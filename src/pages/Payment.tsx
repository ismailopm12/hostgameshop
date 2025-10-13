import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CreditCard, Wallet, Shield, CheckCircle, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import AuthCheck from "@/components/AuthCheck";
import { motion } from "framer-motion";

interface OrderDetails {
  product?: string;
  variant?: string;
  variantId?: string;
  price?: string;
  playerUID?: string;
  playerName?: string;
  whatsappNumber?: string;
  paymentMethod?: string;
}

interface User {
  id: string;
  email: string;
  full_name: string;
  phone: string;
}

const Payment = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  
  const orderDetails = (location.state || {}) as OrderDetails;

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();
      
      if (!error) {
        setUser(profile as User);
      }
    }
  };

  const handlePayment = async () => {
    if (!user) {
      toast({
        title: "Error",
        description: "Please login to continue",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    if (!orderDetails.variantId || !orderDetails.price) {
      toast({
        title: "Error",
        description: "Order details are missing",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    
    try {
      // Create order in database
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          product_variant_id: orderDetails.variantId,
          player_uid: orderDetails.playerUID,
          player_name: orderDetails.playerName,
          whatsapp_number: orderDetails.whatsappNumber,
          quantity: 1,
          total_amount: parseFloat(orderDetails.price.replace(/[^0-9.]/g, '')),
          status: "pending",
          payment_method: orderDetails.paymentMethod,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Create payment record
      const { data: payment, error: paymentError } = await supabase
        .from("payments")
        .insert({
          order_id: order.id,
          user_id: user.id,
          amount: parseFloat(orderDetails.price.replace(/[^0-9.]/g, '')),
          payment_method: orderDetails.paymentMethod,
          payment_provider: "uddokta_pay",
          status: "pending",
        })
        .select()
        .single();

      if (paymentError) throw paymentError;

      // Call Uddokta Pay API
      const { data: paymentData, error: functionError } = await supabase.functions.invoke(
        "uddokta-pay",
        {
          body: {
            orderId: order.id,
            amount: parseFloat(orderDetails.price.replace(/[^0-9.]/g, '')),
            customerEmail: user.email,
            customerName: user.full_name || "Customer",
            customerPhone: orderDetails.whatsappNumber || user.phone || "01700000000",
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
      console.error("Payment error:", error);
      toast({
        title: "Payment Failed",
        description: (error as Error).message || "Failed to process payment",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  if (!orderDetails.product) {
    return (
      <AuthCheck>
        <div className="min-h-screen bg-background flex flex-col">
          <Header />
          <main className="flex-1 container mx-auto px-4 py-8">
            <Card className="max-w-md mx-auto text-center">
              <CardContent className="p-8">
                <p className="text-muted-foreground">No order details found</p>
                <Button onClick={() => navigate("/")} className="mt-4">
                  Go Home
                </Button>
              </CardContent>
            </Card>
          </main>
          <Footer />
          <MobileBottomNav />
        </div>
      </AuthCheck>
    );
  }

  return (
    <AuthCheck>
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/10 flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-md mx-auto space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="mx-auto bg-primary/10 p-3 rounded-full w-16 h-16 flex items-center justify-center mb-4"
                  >
                    <CreditCard className="h-8 w-8 text-primary" />
                  </motion.div>
                  <CardTitle className="text-2xl font-bold">Complete Payment</CardTitle>
                  <CardDescription>
                    Secure checkout for your game credits
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    Order Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Product:</span>
                      <span className="font-medium">{orderDetails.product}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Package:</span>
                      <span className="font-medium">{orderDetails.variant}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Player UID:</span>
                      <span className="font-medium">{orderDetails.playerUID}</span>
                    </div>
                    {orderDetails.playerName && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Player Name:</span>
                        <span className="font-medium">{orderDetails.playerName}</span>
                      </div>
                    )}
                    {orderDetails.whatsappNumber && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">WhatsApp:</span>
                        <span className="font-medium">{orderDetails.whatsappNumber}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Payment Method:</span>
                      <span className="font-medium">{orderDetails.paymentMethod}</span>
                    </div>
                    <hr />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total Amount:</span>
                      <span className="text-primary">{orderDetails.price}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    Payment Instructions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 border border-green-200 dark:border-green-800 rounded-lg p-4">
                      <div className="flex items-start space-x-3">
                        <Lock className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium text-green-800 dark:text-green-200">
                            Secure Payment Gateway
                          </p>
                          <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                            You will be redirected to Uddokta Pay secure payment gateway
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-primary/10 rounded-lg p-2">
                        <p className="text-xs text-primary font-medium">Instant</p>
                        <p className="text-xs text-muted-foreground">Delivery</p>
                      </div>
                      <div className="bg-primary/10 rounded-lg p-2">
                        <p className="text-xs text-primary font-medium">24/7</p>
                        <p className="text-xs text-muted-foreground">Support</p>
                      </div>
                      <div className="bg-primary/10 rounded-lg p-2">
                        <p className="text-xs text-primary font-medium">Secure</p>
                        <p className="text-xs text-muted-foreground">Payment</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground text-center">
                      After successful payment, your voucher code will be automatically delivered to your account.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <Button 
                    onClick={handlePayment}
                    disabled={isProcessing}
                    className="w-full py-6 text-lg font-semibold"
                    size="lg"
                  >
                    {isProcessing ? (
                      <div className="flex items-center space-x-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Processing Payment...</span>
                      </div>
                    ) : (
                      `Pay ${orderDetails.price}`
                    )}
                  </Button>

                  <div className="mt-4 text-center">
                    <p className="text-xs text-muted-foreground">
                      By proceeding, you agree to our Terms & Conditions
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="text-center space-y-2">
                    <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                      <Shield className="h-4 w-4" />
                      Secure Payment Gateway
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Your payment information is protected with bank-level security
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </main>
        <Footer />
        <MobileBottomNav />
      </div>
    </AuthCheck>
  );
};

export default Payment;