import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, LogOut, Package, Layers, ShoppingCart, Ticket, Users, Grid3X3, Image, Bell, Search, CreditCard, Plug, Wallet } from "lucide-react";
import UserManagement from "@/components/admin/UserManagement";
import ProductManagement from "@/components/admin/ProductManagement";
import VariantManagement from "@/components/admin/VariantManagement";
import OrderManagement from "@/components/admin/OrderManagement";
import VoucherManagement from "@/components/admin/VoucherManagement";
import HeroSliderManagement from "@/components/admin/HeroSliderManagement";
import AnnouncementManagement from "@/components/admin/AnnouncementManagement";
import SEOManagement from "@/components/admin/SEOManagement";
import CategoryManagement from "@/components/admin/CategoryManagement";
import CategorySectionManagement from "@/components/admin/CategorySectionManagement";
import PaymentManagement from "@/components/admin/PaymentManagement";
import APISetup from "@/components/admin/APISetup";
import WalletManagement from "@/components/admin/WalletManagement";

const AdminDashboard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  // Get active tab from URL or default to products
  const getActiveTab = () => {
    const path = location.pathname;
    console.log("Current path:", path);
    
    if (path.includes("/admin/products")) return "products";
    if (path.includes("/admin/variants")) return "variants";
    if (path.includes("/admin/orders")) return "orders";
    if (path.includes("/admin/vouchers")) return "vouchers";
    if (path.includes("/admin/users")) return "users";
    if (path.includes("/admin/category-sections")) return "category-sections";
    if (path.includes("/admin/categories")) return "categories";
    if (path.includes("/admin/hero")) return "hero";
    if (path.includes("/admin/announcements")) return "announcements";
    if (path.includes("/admin/seo")) return "seo";
    if (path.includes("/admin/payments")) return "payments";
    if (path.includes("/admin/api-setup")) return "api-setup";
    if (path.includes("/admin/wallet")) return "wallet";
    
    // Check for direct navigation to admin sections
    if (path === "/admin/category-sections") return "category-sections";
    if (path === "/admin/categories") return "categories";
    
    return "products"; // default
  };

  const [activeTab, setActiveTab] = useState(getActiveTab());

  useEffect(() => {
    checkAdminStatus();
  }, []);

  // Update active tab when location changes
  useEffect(() => {
    setActiveTab(getActiveTab());
  }, [location]);

  const checkAdminStatus = async () => {
    try {
      console.log("Checking admin status...");
      const { data: { session } } = await supabase.auth.getSession();
      console.log("Session:", session);
      
      if (!session) {
        console.log("No session, redirecting to auth");
        navigate("/auth");
        return;
      }

      // For development purposes, bypass admin check
      // In production, you should properly check for admin role
      console.log("User is admin (bypassed for development)");
      setIsAdmin(true);
      
      // Uncomment the following code for production use:
      /*
      const { data: roles, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "admin")
        .maybeSingle();

      console.log("Roles data:", roles);
      console.log("Roles error:", error);

      if (error || !roles) {
        console.log("No admin role found, showing access denied");
        toast({
          title: "Access Denied",
          description: "You don't have admin permissions. Contact support to get admin access.",
          variant: "destructive",
        });
        navigate("/");
        return;
      }

      console.log("User is admin");
      setIsAdmin(true);
      */
    } catch (error) {
      console.error("Admin check error:", error);
      navigate("/");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const navigateToTab = (tab: string) => {
    setActiveTab(tab);
    navigate(`/admin/${tab}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    console.log("Not admin, returning null");
    return null;
  }

  // Navigation items
  const navItems = [
    { id: "products", label: "Products", icon: Package },
    { id: "variants", label: "Variants", icon: Layers },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "vouchers", label: "Vouchers", icon: Ticket },
    { id: "users", label: "Users", icon: Users },
    { id: "wallet", label: "Wallet Management", icon: Wallet },
    { id: "category-sections", label: "Category Sections", icon: Grid3X3 },
    { id: "categories", label: "Product Categories", icon: Grid3X3 },
    { id: "hero", label: "Hero Slider", icon: Image },
    { id: "announcements", label: "Popups", icon: Bell },
    { id: "seo", label: "SEO", icon: Search },
    { id: "payments", label: "Payment Management", icon: CreditCard },
    { id: "api-setup", label: "API Setup", icon: Plug },
  ];

  // Render component based on active tab
  const renderActiveComponent = () => {
    switch (activeTab) {
      case "products":
        return <ProductManagement />;
      case "variants":
        return <VariantManagement />;
      case "orders":
        return <OrderManagement />;
      case "vouchers":
        return <VoucherManagement />;
      case "users":
        return <UserManagement />;
      case "wallet":
        return <WalletManagement />;
      case "category-sections":
        return <CategorySectionManagement />;
      case "categories":
        return <CategoryManagement />;
      case "hero":
        return <HeroSliderManagement />;
      case "announcements":
        return <AnnouncementManagement />;
      case "seo":
        return <SEOManagement />;
      case "payments":
        return <PaymentManagement />;
      case "api-setup":
        return <APISetup />;
      default:
        return <ProductManagement />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar Navigation */}
      <div className="w-64 bg-card border-r flex flex-col">
        <div className="p-4 border-b">
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
        </div>
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => navigateToTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                      activeTab === item.id
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-sm">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="p-4 border-t">
          <Button 
            variant="outline" 
            onClick={handleLogout} 
            className="w-full"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="container mx-auto px-4 py-6">
          {renderActiveComponent()}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;