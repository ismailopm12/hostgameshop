import { Button } from "@/components/ui/button";
import { Home, Plus, Calendar, Asterisk, User, Shield } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";

interface User {
  id: string;
  email: string;
}

const MobileBottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user as User);
        checkAdminStatus(session.user.id);
      } else {
        setUser(null);
        setIsAdmin(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setUser(session.user as User);
      checkAdminStatus(session.user.id);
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

  const navItems = [
    { id: "home", icon: Home, label: "Home", path: "/" },
    { id: "add-money", icon: Plus, label: "Add Money", path: "/add-money" },
    { id: "my-orders", icon: Calendar, label: "My Orders", path: "/my-orders" },
    { id: "my-codes", icon: Asterisk, label: "My Codes", path: "/my-codes" },
    ...(isAdmin ? [{ id: "admin", icon: Shield, label: "Admin", path: "/admin" }] : []),
    { id: "profile", icon: User, label: user ? "Profile" : "Login", path: user ? "/profile" : "/auth" }
  ];

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  return (
    <motion.div 
      className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 shadow-2xl"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="flex items-center justify-around py-3 px-2 bg-gradient-to-t from-card to-card/90 backdrop-blur-sm">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Button
                variant="ghost"
                size="sm"
                className={`flex flex-col items-center space-y-1 h-auto py-1 px-2 min-w-0 flex-1 rounded-xl ${
                  isActive 
                    ? "text-primary bg-primary/10" 
                    : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                }`}
                onClick={() => handleNavigation(item.path)}
                whileTap={{ scale: 0.9 }}
              >
                <motion.div
                  animate={{ 
                    scale: isActive ? 1.2 : 1,
                    y: isActive ? -5 : 0
                  }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Icon className={`h-5 w-5 ${isActive ? "text-primary" : ""}`} />
                </motion.div>
                <span className={`text-xs font-medium truncate ${isActive ? "text-primary font-semibold" : ""}`}>
                  {item.label}
                </span>
              </Button>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default MobileBottomNav;