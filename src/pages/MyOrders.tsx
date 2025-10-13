import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import AuthCheck from "@/components/AuthCheck";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Loader2, Package, Clock, CheckCircle, XCircle, CreditCard } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface Order {
  id: string;
  user_id: string;
  product_variant_id: string;
  player_uid: string | null;
  player_name: string | null;
  whatsapp_number: string | null;
  quantity: number;
  total_amount: number;
  status: string;
  payment_method: string | null;
  created_at: string;
  updated_at: string;
  product_variants?: {
    name: string;
    price: number;
    products?: {
      name: string;
    };
  };
  profiles?: {
    full_name: string | null;
  };
  voucher_codes?: Array<{
    count: number;
  }>;
}

const MyOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyOrders();
  }, []);

  const fetchMyOrders = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/auth");
        return;
      }

      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          product_variants(
            name,
            price,
            products(name)
          ),
          profiles(full_name),
          voucher_codes(count)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setOrders((data as Order[]) || []);
    } catch (error) {
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "default";
      case "pending":
        return "secondary";
      case "processing":
        return "secondary";
      case "failed":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4" />;
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "processing":
        return <Clock className="h-4 w-4" />;
      case "failed":
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getInitials = (name: string | null) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <AuthCheck>
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/10 flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl mx-auto"
          >
            <div className="text-center mb-8">
              <motion.h1 
                className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                My Orders
              </motion.h1>
              <motion.p 
                className="text-muted-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                Track your game credit purchases
              </motion.p>
            </div>
            
            <div className="space-y-4">
              {orders.map((order, index) => {
                const voucherCount = order.voucher_codes?.[0]?.count || 0;
                return (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <Card className="hover:shadow-lg transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm">
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-4 flex-1">
                            <Avatar className="w-14 h-14 mt-1">
                              <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                                {getInitials(order.profiles?.full_name)}
                              </AvatarFallback>
                            </Avatar>
                            
                            <div className="flex-1">
                              <h3 className="font-bold text-lg text-foreground">
                                {order.product_variants?.products?.name}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {order.product_variants?.name}
                              </p>
                              <div className="flex items-center gap-3 mt-3 flex-wrap">
                                <div className="flex items-center gap-1">
                                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-sm font-medium">৳{order.total_amount}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Package className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-sm text-muted-foreground">
                                    Qty: {order.quantity}
                                  </span>
                                </div>
                                {voucherCount > 0 && (
                                  <Badge variant="outline" className="text-xs gap-1">
                                    <Package className="h-3 w-3" />
                                    {voucherCount} code{voucherCount > 1 ? 's' : ''}
                                  </Badge>
                                )}
                              </div>
                              {order.player_uid && (
                                <p className="text-xs text-muted-foreground mt-2">
                                  Player UID: {order.player_uid}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <Badge variant={getStatusColor(order.status)} className="flex items-center gap-1">
                              {getStatusIcon(order.status)}
                              <span>{order.status.toUpperCase()}</span>
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-2">
                              {new Date(order.created_at).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(order.created_at).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            {orders.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="text-center py-12 border-0 bg-white/80 backdrop-blur-sm">
                  <CardContent>
                    <div className="bg-primary/10 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                      <Package className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No orders found</h3>
                    <p className="text-muted-foreground mb-6">
                      Your order history will appear here
                    </p>
                    <Button 
                      className="py-5 px-8 text-lg"
                      onClick={() => navigate("/")}
                    >
                      Start Shopping
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </motion.div>
        </main>
        <Footer />
        <MobileBottomNav />
      </div>
    </AuthCheck>
  );
};

export default MyOrders;