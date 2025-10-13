import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import AddMoney from "./pages/AddMoney";
import MyOrders from "./pages/MyOrders";
import MyCodes from "./pages/MyCodes";
import Profile from "./pages/Profile";
import ProductDetails from "./pages/ProductDetails";
import Payment from "./pages/Payment";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailed from "./pages/PaymentFailed";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import AdminDashboard from "./pages/AdminDashboard";
import GrantAdmin from "./pages/GrantAdmin";
import TestAdmin from "./pages/TestAdmin";
import DevAdminTools from "./pages/DevAdminTools";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/grant-admin" element={<GrantAdmin />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
          <Route path="/test-admin" element={<TestAdmin />} />
          <Route path="/dev-admin-tools" element={<DevAdminTools />} />
          <Route path="/add-money" element={<AddMoney />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/my-codes" element={<MyCodes />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/product/:productId" element={<ProductDetails />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/payment-failed" element={<PaymentFailed />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;