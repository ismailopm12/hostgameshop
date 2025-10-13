import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle, Download, Share, Gift, Clock, UserCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const PaymentSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const orderData = location.state || {};

  const handleDownloadReceipt = () => {
    toast({
      title: "Download Started",
      description: "Receipt is being downloaded...",
    });
  };

  const handleShareReceipt = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Order Receipt - GamesBazar',
        text: `Order ${orderData.orderId} completed successfully!`,
        url: window.location.href,
      });
    } else {
      toast({
        title: "Share",
        description: "Share feature not supported on this device",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto space-y-6">
          {/* Success Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="text-center shadow-xl border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="flex justify-center mb-6"
                >
                  <div className="bg-green-100 dark:bg-green-900/50 p-4 rounded-full">
                    <CheckCircle className="w-16 h-16 text-green-500" />
                  </div>
                </motion.div>
                <motion.h1 
                  className="text-3xl font-bold text-green-600 mb-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  Payment Successful!
                </motion.h1>
                <motion.p 
                  className="text-muted-foreground text-lg"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  Your order has been processed successfully
                </motion.p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Order Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="h-5 w-5 text-primary" />
                  Order Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Order ID:</span>
                    <span className="font-medium">{orderData.orderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Transaction ID:</span>
                    <span className="font-medium">{orderData.transactionId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Product:</span>
                    <span className="font-medium">{orderData.product}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Package:</span>
                    <span className="font-medium">{orderData.variant}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Player UID:</span>
                    <span className="font-medium">{orderData.playerUID}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount Paid:</span>
                    <span className="font-medium text-green-600">{orderData.price}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Date & Time:</span>
                    <span className="font-medium">{new Date().toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status:</span>
                    <span className="font-medium text-green-600 flex items-center gap-1">
                      <CheckCircle className="h-4 w-4" />
                      COMPLETED
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Delivery Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-primary" />
                  Delivery Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-3">
                    <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                    <span className="font-medium text-green-800 dark:text-green-200">
                      Diamonds Delivered Successfully!
                    </span>
                  </div>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    Your {orderData.variant} have been added to your Free Fire account. 
                    Please check your in-game balance.
                  </p>
                </div>
                
                <div className="mt-4 text-center">
                  <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm">
                    <Clock className="h-4 w-4" />
                    <span>Delivery completed in less than 1 minute!</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    variant="outline" 
                    onClick={handleDownloadReceipt}
                    className="flex items-center space-x-2 py-5"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={handleShareReceipt}
                    className="flex items-center space-x-2 py-5"
                  >
                    <Share className="w-4 h-4" />
                    <span>Share</span>
                  </Button>
                </div>
                
                <Button 
                  onClick={() => navigate("/my-orders")}
                  className="w-full py-5 text-lg font-medium"
                >
                  View My Orders
                </Button>
                
                <Button 
                  onClick={() => navigate("/")}
                  variant="ghost"
                  className="w-full py-5"
                >
                  Continue Shopping
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Support */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-5 text-center">
                <h3 className="font-medium mb-3">Need help?</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Contact our support team
                </p>
                <div className="flex justify-center space-x-3">
                  <Button variant="outline" size="sm" className="flex items-center gap-2">
                    <span>💬</span>
                    <span>WhatsApp</span>
                  </Button>
                  <Button variant="outline" size="sm" className="flex items-center gap-2">
                    <span>👤</span>
                    <span>Live Chat</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
};

export default PaymentSuccess;