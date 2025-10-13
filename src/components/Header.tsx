import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Search, User, LogOut, Shield, Wallet, ShoppingBag, Code, MessageCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";

interface User {
  id: string;
  email: string;
  // Add other user properties as needed
}

const Header = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [balance, setBalance] = useState<number>(0);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user as User);
        checkAdminStatus(session.user.id);
        fetchBalance(session.user.id);
      } else {
        setUser(null);
        setIsAdmin(false);
        setBalance(0);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setUser(session.user as User);
      checkAdminStatus(session.user.id);
      fetchBalance(session.user.id);
    }
  };

  const checkAdminStatus = async (userId: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();
    
    setIsAdmin(!!data);
  };

  const fetchBalance = async (userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("balance")
      .eq("id", userId)
      .single();
    
    if (data) {
      setBalance(Number(data.balance) || 0);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logged out",
      description: "You have been successfully logged out",
    });
    navigate("/");
  };

  const openWhatsApp = () => {
    window.open('https://wa.me/966548738812', '_blank');
  };

  return (
    <motion.header 
      className="bg-card border-b border-border sticky top-0 z-50 shadow-lg"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="container mx-auto px-4">
        {/* Removed top notice bar as requested */}
        
        {/* Main Header */}
        <div className="flex items-center justify-between py-4">
          <motion.a 
            href="/" 
            className="flex items-center space-x-2 cursor-pointer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-primary-foreground font-bold text-xl">GB</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                BD GAMES BAZAR
              </h1>
              <p className="text-xs text-muted-foreground">Gaming Voucher Shop</p>
            </div>
          </motion.a>

          <div className="flex items-center gap-3">
            {/* WhatsApp Support Button - Always visible */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2 bg-green-500 hover:bg-green-600 text-white border-green-500 hidden md:flex"
                onClick={openWhatsApp}
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Support
              </Button>
            </motion.div>

            {user ? (
              <>
                <motion.div 
                  className="hidden md:flex items-center gap-2 mr-2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Badge variant="secondary" className="flex items-center gap-1 px-3 py-2 text-sm">
                    <Wallet className="h-4 w-4" />
                    ৳{balance.toFixed(2)}
                  </Badge>
                </motion.div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <Button variant="outline" size="sm" className="gap-2">
                        <User className="h-4 w-4" />
                        <span className="hidden md:inline">Account</span>
                      </Button>
                    </motion.div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col">
                        <span className="font-medium">{user.email}</span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <Wallet className="h-3 w-3" />
                          Balance: ৳{balance.toFixed(2)}
                        </span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    
                    {isAdmin && (
                      <>
                        <DropdownMenuItem onClick={() => navigate("/admin")}>
                          <Shield className="mr-2 h-4 w-4" />
                          Admin Dashboard
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    )}
                    
                    <DropdownMenuItem onClick={() => navigate("/profile")}>
                      <User className="mr-2 h-4 w-4" />
                      My Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/add-money")}>
                      <Wallet className="mr-2 h-4 w-4" />
                      Add Money
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/my-orders")}>
                      <ShoppingBag className="mr-2 h-4 w-4" />
                      My Orders
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/my-codes")}>
                      <Code className="mr-2 h-4 w-4" />
                      My Codes
                    </DropdownMenuItem>
                    
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                {/* Mobile responsive buttons */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="flex gap-2"
                >
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => navigate("/auth")} 
                    className="mr-2 text-sm md:text-base"
                  >
                    Register
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={() => navigate("/auth")}
                    className="text-sm md:text-base"
                  >
                    Login
                  </Button>
                </motion.div>
              </>
            )}
            
            {/* WhatsApp Support Button for Mobile */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="md:hidden"
            >
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-1 bg-green-500 hover:bg-green-600 text-white border-green-500 p-2"
                onClick={openWhatsApp}
              >
                <MessageCircle className="h-4 w-4" />
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;