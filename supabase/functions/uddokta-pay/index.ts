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
    const { orderId, amount, customerEmail, customerName, customerPhone } = await req.json();

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get Uddokta Pay credentials from secrets
    const UDDOKTA_API_KEY = Deno.env.get('UDDOKTA_API_KEY');
    const UDDOKTA_API_URL = Deno.env.get('UDDOKTA_API_URL') || 'https://sandbox.uddoktapay.com/api/checkout-v2';

    if (!UDDOKTA_API_KEY) {
      throw new Error('UDDOKTA_API_KEY not configured');
    }

    // Create payment request to Uddokta Pay
    const paymentData = {
      full_name: customerName,
      email: customerEmail,
      amount: amount,
      metadata: {
        order_id: orderId,
      },
      redirect_url: `${req.headers.get('origin')}/payment-success`,
      cancel_url: `${req.headers.get('origin')}/payment-failed`,
      webhook_url: `${Deno.env.get('SUPABASE_URL')}/functions/v1/uddokta-webhook`,
    };

    console.log('Creating payment with Uddokta Pay:', paymentData);

    const response = await fetch(UDDOKTA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'RT-UDDOKTAPAY-API-KEY': UDDOKTA_API_KEY,
      },
      body: JSON.stringify(paymentData),
    });

    const responseData = await response.json();
    console.log('Uddokta Pay response:', responseData);

    if (!response.ok) {
      throw new Error(`Uddokta Pay error: ${JSON.stringify(responseData)}`);
    }

    // Update payment record in database
    const { error: updateError } = await supabaseClient
      .from('payments')
      .update({
        transaction_id: responseData.invoice_id,
        payment_provider: 'uddokta_pay',
      })
      .eq('order_id', orderId);

    if (updateError) {
      console.error('Error updating payment record:', updateError);
    }

    return new Response(
      JSON.stringify({
        payment_url: responseData.payment_url,
        invoice_id: responseData.invoice_id,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error: any) {
    console.error('Error in uddokta-pay function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});