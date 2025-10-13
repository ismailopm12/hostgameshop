import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Wallet, CreditCard, Smartphone, Building, Plus, ArrowUpCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  balance: number | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

const AddMoney = () => {
  const [amount, setAmount] = useState("");
  const [selectedMethod, setSelectedMethod] = useState("");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: profile, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        
        if (!error) {
          setUser(profile as UserProfile);
        }
      }
    } catch (error) {
      console.error("Error fetching user:", error);
    } finally {
      setLoading(false);
    }
  };

  const paymentMethods = [
    { id: "bkash", name: "bKash", icon: "💳", color: "bg-pink-500", iconComponent: CreditCard },
    { id: "nagad", name: "Nagad", icon: "📱", color: "bg-orange-500", iconComponent: Smartphone },
    { id: "rocket", name: "Rocket", icon: "🚀", color: "bg-purple-500", iconComponent: ArrowUpCircle },
    { id: "bank", name: "Bank Transfer", icon: "🏦", color: "bg-blue-500", iconComponent: Building }
  ];

  const quickAmounts = [100, 200, 500, 1000, 2000, 5000];

  const handleAddMoney = () => {
    if (!amount || !selectedMethod) {
      toast({
        title: "Error",
        description: "Please select amount and payment method",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Success",
      description: `Redirecting to ${selectedMethod} for ৳${amount} payment`,
    });
  };

  return (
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
                  <Plus className="h-8 w-8 text-primary" />
                </motion.div>
                <CardTitle className="text-2xl font-bold">Add Money to Wallet</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Select amount and payment method to add funds
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Current Balance */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Card className="bg-gradient-to-r from-blue-500 to-purple-500 text-white border-0 shadow-lg">
                    <CardContent className="p-5 text-center">
                      <p className="text-sm opacity-90 flex items-center justify-center gap-2">
                        <Wallet className="h-4 w-4" />
                        Current Balance
                      </p>
                      <motion.p 
                        className="text-3xl font-bold mt-2"
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.5, type: "spring", stiffness: 300 }}
                      >
                        ৳{loading ? "0.00" : (user?.balance || "0.00")}
                      </motion.p>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Amount Section */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <div className="space-y-4">
                    <Label htmlFor="amount" className="text-base font-medium">Enter Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="Enter amount in BDT"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="py-6 text-lg"
                    />
                    
                    {/* Quick Amount Buttons */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Quick Amounts</p>
                      <div className="grid grid-cols-3 gap-2">
                        {quickAmounts.map((quickAmount, index) => (
                          <motion.div
                            key={quickAmount}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.5 + index * 0.1 }}
                          >
                            <Button
                              key={quickAmount}
                              variant="outline"
                              size="sm"
                              onClick={() => setAmount(quickAmount.toString())}
                              className="w-full py-4 text-sm font-medium"
                            >
                              ৳{quickAmount}
                            </Button>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Payment Methods */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <div className="space-y-4">
                    <Label className="text-base font-medium">Select Payment Method</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {paymentMethods.map((method, index) => {
                        const IconComponent = method.iconComponent;
                        return (
                          <motion.div
                            key={method.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 + index * 0.1 }}
                          >
                            <Button
                              key={method.id}
                              variant={selectedMethod === method.id ? "default" : "outline"}
                              className={`h-20 flex flex-col items-center justify-center space-y-2 ${
                                selectedMethod === method.id ? method.color + " text-white" : ""
                              }`}
                              onClick={() => setSelectedMethod(method.id)}
                            >
                              <IconComponent className="h-6 w-6" />
                              <span className="text-sm font-medium">{method.name}</span>
                            </Button>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                >
                  <Button 
                    onClick={handleAddMoney}
                    className="w-full py-6 text-lg font-semibold"
                    size="lg"
                    disabled={!amount || !selectedMethod}
                  >
                    Add Money
                  </Button>
                </motion.div>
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

export default AddMoney;