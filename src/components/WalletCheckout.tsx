import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CreditCard, Wallet, CheckCircle, XCircle, ArrowRight, Lock } from "lucide-react";

interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  balance: number | null;
}

const WalletCheckout = ({ amount, onSuccess, onCancel }: { amount: number; onSuccess: () => void; onCancel: () => void }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"wallet" | "uddokta">("wallet");
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id, email, full_name, balance")
        .eq("id", session.user.id)
        .single();

      if (error) throw error;
      setUser(data as UserProfile);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load user data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleWalletPayment = async () => {
    if (!user) return;
    
    setProcessing(true);
    try {
      // Check if user has sufficient balance
      const currentBalance = user.balance || 0;
      if (currentBalance < amount) {
        toast({
          title: "Insufficient Balance",
          description: `You need ৳${(amount - currentBalance).toFixed(2)} more in your wallet.`,
          variant: "destructive",
        });
        setProcessing(false);
        return;
      }

      // Deduct amount from wallet
      const newBalance = currentBalance - amount;
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ balance: newBalance })
        .eq("id", user.id);

      if (updateError) throw updateError;

      // Create payment record
      const { error: paymentError } = await supabase
        .from("payments")
        .insert({
          user_id: user.id,
          amount: -amount,
          payment_method: "wallet",
          status: "completed",
          order_id: "wallet_payment_" + Date.now(),
        });

      if (paymentError) throw paymentError;

      toast({
        title: "Payment Successful",
        description: `৳${amount.toFixed(2)} deducted from your wallet.`,
        variant: "success",
      });

      // Refresh user data
      fetchUser();
      onSuccess();
    } catch (error) {
      toast({
        title: "Payment Failed",
        description: "Failed to process wallet payment",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleUddoktaPayment = async () => {
    setProcessing(true);
    try {
      if (!user) throw new Error("User not found");
      
      // Create a temporary order for Uddokta Pay
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          product_variant_id: null,
          player_uid: null,
          player_name: null,
          whatsapp_number: null,
          quantity: 1,
          total_amount: amount,
          status: "pending",
          payment_method: "uddokta_pay",
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Call Uddokta Pay API
      const { data: paymentData, error: functionError } = await supabase.functions.invoke(
        "uddokta-pay",
        {
          body: {
            orderId: order.id,
            amount: amount,
            customerEmail: user.email,
            customerName: user.full_name || "Customer",
            customerPhone: "",
            isWalletTopup: true
          },
        }
      );

      if (functionError) throw functionError;

      // Redirect to Uddokta Pay payment page
      if (paymentData?.payment_url) {
        window.location.href = paymentData.payment_url;
      } else {
        throw new Error("Payment URL not received");
      }
    } catch (error) {
      toast({
        title: "Payment Failed",
        description: (error as Error).message || "Failed to initiate Uddokta payment",
        variant: "destructive",
      });
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const userBalance = user?.balance || 0;
  const isSufficientBalance = userBalance >= amount;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="w-full max-w-md mx-auto shadow-xl border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader className="text-center pb-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
            className="mx-auto bg-primary/10 p-3 rounded-full w-16 h-16 flex items-center justify-center mb-4"
          >
            <Lock className="h-8 w-8 text-primary" />
          </motion.div>
          <CardTitle className="text-2xl font-bold">Payment Options</CardTitle>
          <p className="text-sm text-muted-foreground">
            Choose your preferred payment method
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center bg-gradient-to-r from-primary/5 to-secondary/5 p-4 rounded-lg"
          >
            <p className="text-lg font-semibold">Total Amount: ৳{amount.toFixed(2)}</p>
            <div className="flex items-center justify-center gap-2 mt-2">
              <Wallet className="h-4 w-4 text-primary" />
              <p className="text-sm text-muted-foreground">
                Current Balance: ৳{userBalance.toFixed(2)}
              </p>
            </div>
            {!isSufficientBalance && (
              <p className="text-sm text-orange-500 mt-2 flex items-center justify-center gap-1">
                <XCircle className="h-4 w-4" />
                Insufficient balance. Add funds to your wallet.
              </p>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-4"
          >
            <div>
              <Label className="text-base font-medium flex items-center gap-2 mb-3">
                <CreditCard className="h-4 w-4" />
                Payment Method
              </Label>
              <div className="grid grid-cols-2 gap-4">
                <Button
                  variant={paymentMethod === "wallet" ? "default" : "outline"}
                  className="flex flex-col items-center justify-center h-28 gap-2 py-4"
                  onClick={() => setPaymentMethod("wallet")}
                  disabled={processing}
                >
                  <Wallet className="h-8 w-8" />
                  <span className="font-medium">Wallet</span>
                  <span className="text-xs text-muted-foreground text-center">
                    ৳{userBalance.toFixed(2)}
                  </span>
                  {isSufficientBalance ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                </Button>
                <Button
                  variant={paymentMethod === "uddokta" ? "default" : "outline"}
                  className="flex flex-col items-center justify-center h-28 gap-2 py-4"
                  onClick={() => setPaymentMethod("uddokta")}
                  disabled={processing}
                >
                  <CreditCard className="h-8 w-8" />
                  <span className="font-medium">Uddokta Pay</span>
                  <span className="text-xs text-muted-foreground text-center">Online Payment</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex gap-3 pt-4"
            >
              <Button
                variant="outline"
                onClick={onCancel}
                className="flex-1 py-5"
                disabled={processing}
              >
                Cancel
              </Button>
              <Button
                onClick={paymentMethod === "wallet" ? handleWalletPayment : handleUddoktaPayment}
                className="flex-1 flex items-center gap-2 py-5"
                disabled={processing || (paymentMethod === "wallet" && !isSufficientBalance)}
              >
                {processing && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                )}
                {paymentMethod === "wallet" ? "Pay with Wallet" : "Pay with Uddokta"}
              </Button>
            </motion.div>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default WalletCheckout;