import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation, useNavigate } from "react-router-dom";
import { XCircle, RefreshCw, MessageCircle, AlertTriangle, HelpCircle } from "lucide-react";
import { motion } from "framer-motion";

const PaymentFailed = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const orderData = location.state || {};

  const handleRetryPayment = () => {
    navigate("/payment", { state: orderData });
  };

  const handleContactSupport = () => {
    // Open WhatsApp or contact support
    window.open("https://wa.me/8809613827683", "_blank");
  };

  const commonIssues = [
    {
      issue: "Insufficient Balance",
      solution: "Please add money to your wallet and try again"
    },
    {
      issue: "Network Error", 
      solution: "Check your internet connection and retry"
    },
    {
      issue: "Bank Declined",
      solution: "Contact your bank or try a different payment method"
    },
    {
      issue: "Session Expired",
      solution: "Please start a new order from the beginning"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950 flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto space-y-6">
          {/* Failure Header */}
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
                  <div className="bg-red-100 dark:bg-red-900/50 p-4 rounded-full">
                    <XCircle className="w-16 h-16 text-red-500" />
                  </div>
                </motion.div>
                <motion.h1 
                  className="text-3xl font-bold text-red-600 mb-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  Payment Failed!
                </motion.h1>
                <motion.p 
                  className="text-muted-foreground text-lg"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  We couldn't process your payment. Please try again.
                </motion.p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Error Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-primary" />
                  Error Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <p className="text-sm text-red-800 dark:text-red-200">
                    <strong>Error:</strong> {orderData.error || "Payment processing failed"}
                  </p>
                </div>
                
                {orderData.product && (
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Product:</span>
                      <span className="font-medium">{orderData.product}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Package:</span>
                      <span className="font-medium">{orderData.variant}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Amount:</span>
                      <span className="font-medium">{orderData.price}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Time:</span>
                      <span className="font-medium">{new Date().toLocaleString()}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-5 space-y-4">
                <Button 
                  onClick={handleRetryPayment}
                  className="w-full flex items-center space-x-2 py-5 text-lg font-medium"
                  size="lg"
                >
                  <RefreshCw className="w-5 h-5" />
                  <span>Retry Payment</span>
                </Button>
                
                <Button 
                  onClick={handleContactSupport}
                  variant="outline"
                  className="w-full flex items-center space-x-2 py-5"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Contact Support</span>
                </Button>
                
                <Button 
                  onClick={() => navigate("/")}
                  variant="ghost"
                  className="w-full py-5"
                >
                  Back to Home
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Common Issues */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-primary" />
                  Common Issues & Solutions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {commonIssues.map((item, index) => (
                    <div key={index} className="bg-muted/50 rounded-lg p-4 border">
                      <p className="font-medium text-sm mb-1">{item.issue}</p>
                      <p className="text-xs text-muted-foreground">{item.solution}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Support Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-5 text-center">
                <h3 className="font-medium mb-3">Need Immediate Help?</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Our support team is available 24/7 to assist you
                </p>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-center space-x-2 text-sm bg-primary/10 p-3 rounded-lg">
                    <span>📞</span>
                    <span className="font-medium">09613827683</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm bg-primary/10 p-3 rounded-lg">
                    <span>📧</span>
                    <span className="font-medium">bdgamesbazar.net@gmail.com</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm bg-primary/10 p-3 rounded-lg">
                    <span>⏰</span>
                    <span className="font-medium">24/7 Support Available</span>
                  </div>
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

export default PaymentFailed;