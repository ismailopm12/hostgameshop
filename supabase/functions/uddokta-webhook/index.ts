import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const webhookData = await req.json();
    console.log('Received webhook from Uddokta Pay:', webhookData);

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { invoice_id, status, metadata } = webhookData;
    const orderId = metadata?.order_id;

    if (!orderId) {
      throw new Error('Order ID not found in webhook data');
    }

    // Update payment status
    const paymentStatus = status === 'COMPLETED' ? 'completed' : 'failed';
    
    const { error: paymentError } = await supabaseClient
      .from('payments')
      .update({
        status: paymentStatus,
        completed_at: status === 'COMPLETED' ? new Date().toISOString() : null,
      })
      .eq('order_id', orderId);

    if (paymentError) {
      console.error('Error updating payment:', paymentError);
      throw paymentError;
    }

    // Update order status
    const orderStatus = status === 'COMPLETED' ? 'completed' : 'failed';
    
    const { error: orderError } = await supabaseClient
      .from('orders')
      .update({
        status: orderStatus,
        completed_at: status === 'COMPLETED' ? new Date().toISOString() : null,
      })
      .eq('id', orderId);

    if (orderError) {
      console.error('Error updating order:', orderError);
      throw orderError;
    }

    // If payment completed, assign voucher code
    if (status === 'COMPLETED') {
      // Get order details
      const { data: order, error: fetchError } = await supabaseClient
        .from('orders')
        .select('product_variant_id, quantity, user_id')
        .eq('id', orderId)
        .single();

      if (fetchError) {
        console.error('Error fetching order:', fetchError);
        throw fetchError;
      }

      // Get available voucher codes
      const { data: vouchers, error: voucherError } = await supabaseClient
        .from('voucher_codes')
        .select('id')
        .eq('product_variant_id', order.product_variant_id)
        .eq('status', 'available')
        .limit(order.quantity);

      if (voucherError) {
        console.error('Error fetching vouchers:', voucherError);
        throw voucherError;
      }

      if (!vouchers || vouchers.length < order.quantity) {
        console.error('Not enough voucher codes available');
        // Update order to show insufficient stock
        await supabaseClient
          .from('orders')
          .update({ status: 'failed' })
          .eq('id', orderId);
        
        // Update payment to show failed
        await supabaseClient
          .from('payments')
          .update({ status: 'failed' })
          .eq('order_id', orderId);
      } else {
        // Assign voucher codes to order
        const voucherIds = vouchers.map(v => v.id);
        
        const { error: assignError } = await supabaseClient
          .from('voucher_codes')
          .update({
            order_id: orderId,
            status: 'delivered',
            delivered_at: new Date().toISOString(),
          })
          .in('id', voucherIds);

        if (assignError) {
          console.error('Error assigning vouchers:', assignError);
          throw assignError;
        }

        // Update order status to completed
        await supabaseClient
          .from('orders')
          .update({ status: 'completed' })
          .eq('id', orderId);

        // Update variant stock count
        const { data: variantData, error: variantError } = await supabaseClient
          .from('product_variants')
          .select('stock_quantity')
          .eq('id', order.product_variant_id)
          .single();

        if (variantError) {
          console.error('Error fetching variant:', variantError);
        } else {
          const newStock = (variantData.stock_quantity || 0) - order.quantity;
          
          const { error: stockError } = await supabaseClient
            .from('product_variants')
            .update({
              stock_quantity: Math.max(0, newStock)
            })
            .eq('id', order.product_variant_id);

          if (stockError) {
            console.error('Error updating stock:', stockError);
          }
        }

        console.log(`Assigned ${voucherIds.length} voucher codes to order ${orderId}`);
      }
    }

    return new Response(
      JSON.stringify({ success: true }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error: unknown) {
    console.error('Error in uddokta-webhook function:', error);
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});