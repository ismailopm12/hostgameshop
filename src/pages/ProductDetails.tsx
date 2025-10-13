import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, MessageCircle } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { freeFireApi } from "@/services/freefireApi";

interface Product {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  category: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

interface ProductVariant {
  id: string;
  product_id: string;
  name: string;
  description: string | null;
  price: number;
  stock_quantity: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  voucher_codes?: { count: number }[];
}

const ProductDetails = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState("");
  const [playerUID, setPlayerUID] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [selectedPayment, setSelectedPayment] = useState("");
  const [isCheckingName, setIsCheckingName] = useState(false);
  const [isNameChecked, setIsNameChecked] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      const { data: productData, error: productError } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();

      if (productError) throw productError;

      const { data: variantsData, error: variantsError } = await supabase
        .from("product_variants")
        .select(`
          *,
          voucher_codes(count)
        `)
        .eq("product_id", productId)
        .eq("is_active", true)
        .order("price", { ascending: true });

      if (variantsError) throw variantsError;

      setProduct(productData);
      setVariants(variantsData || []);
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
      navigate("/");
    } finally {
      setIsLoading(false);
    }
  };

  const paymentMethods = [
    { id: "bkash", name: "bKash", icon: "💳", description: "Pay with bKash" },
    { id: "nagad", name: "Nagad", icon: "📱", description: "Pay with Nagad" },
    { id: "rocket", name: "Rocket", icon: "🚀", description: "Pay with Rocket" },
  ];

  const checkPlayerName = async () => {
    if (!playerUID) {
      toast({
        title: "Error",
        description: "Please enter Player UID",
        variant: "destructive"
      });
      return;
    }

    // Validate UID format
    if (!freeFireApi.validateUidFormat(playerUID)) {
      toast({
        title: "Invalid UID",
        description: "Please enter a valid FreeFire Player UID (8-12 digits)",
        variant: "destructive"
      });
      return;
    }

    setIsCheckingName(true);
    try {
      const playerInfo = await freeFireApi.checkPlayerName(playerUID);
      setPlayerName(playerInfo.name);
      setIsNameChecked(true);
      toast({
        title: "Player Verified",
        description: `Player found: ${playerInfo.name}`,
      });
    } catch (error: unknown) {
      toast({
        title: "Player Not Found",
        description: (error as Error).message || "Could not verify player. Please check the UID.",
        variant: "destructive"
      });
      setPlayerName("");
      setIsNameChecked(false);
    } finally {
      setIsCheckingName(false);
    }
  };

  const openWhatsAppSupport = () => {
    window.open('https://wa.me/966548738812', '_blank');
  };

  const handleProceedToPayment = () => {
    if (!selectedVariant || !playerUID || !selectedPayment) {
      toast({
        title: "Error", 
        description: "Please fill all required fields",
        variant: "destructive"
      });
      return;
    }

    // Check if player name has been verified
    if (!isNameChecked) {
      toast({
        title: "Verify Player",
        description: "Please verify the player name before proceeding",
        variant: "destructive"
      });
      return;
    }

    const variant = variants.find(v => v.id === selectedVariant);
    const paymentMethod = paymentMethods.find(p => p.id === selectedPayment);
    
    navigate("/payment", {
      state: {
        product: product?.name,
        variant: variant?.name,
        variantId: variant?.id,
        price: variant ? `৳${variant.price}` : "",
        playerUID,
        playerName,
        whatsappNumber,
        paymentMethod: paymentMethod?.name
      }
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Card className="max-w-md mx-auto text-center">
            <CardContent className="p-8">
              <p className="text-muted-foreground">Product not found</p>
              <Button onClick={() => navigate("/")} className="mt-4">
                Go Home
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-center">{product.name}</CardTitle>
            </CardHeader>
            <CardContent>
              {product.image_url && (
                <img 
                  src={product.image_url} 
                  alt={product.name}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              )}
              <p className="text-center text-muted-foreground">{product.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Badge className="bg-blue-500">1</Badge>
                <span>Select Package</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {variants.map((variant) => {
                  // Calculate actual available stock from voucher codes
                  const availableStock = variant.voucher_codes?.[0]?.count || 0;
                  return (
                    <Button
                      key={variant.id}
                      variant={selectedVariant === variant.id ? "default" : "outline"}
                      className="h-auto p-3 flex flex-col items-center space-y-1"
                      onClick={() => setSelectedVariant(variant.id)}
                      disabled={availableStock === 0}
                    >
                      <span className="text-sm font-medium">{variant.name}</span>
                      <span className="text-xs text-blue-500 font-bold">৳{variant.price}</span>
                      {availableStock === 0 && (
                        <Badge variant="destructive" className="text-xs">Out of Stock</Badge>
                      )}
                      {availableStock > 0 && availableStock < 10 && (
                        <span className="text-xs text-orange-500">Only {availableStock} left</span>
                      )}
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Badge className="bg-green-500">2</Badge>
                <span>Account Info</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="playerUID">Player UID *</Label>
                <div className="flex space-x-2">
                  <Input
                    id="playerUID"
                    placeholder="Enter Player UID (8-12 digits)"
                    value={playerUID}
                    onChange={(e) => setPlayerUID(e.target.value)}
                    className="flex-1"
                  />
                  <Button 
                    onClick={checkPlayerName} 
                    variant="outline"
                    disabled={isCheckingName || !playerUID}
                  >
                    {isCheckingName ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Check Name"
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Enter your FreeFire Player UID to verify your account</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="whatsappNumber">WhatsApp Number (Optional)</Label>
                <Input
                  id="whatsappNumber"
                  placeholder="Enter WhatsApp number for order updates"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  type="tel"
                />
                <p className="text-xs text-muted-foreground">We'll use this number to send order updates and support you</p>
              </div>

              {playerName && (
                <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-3">
                  <p className="text-sm text-green-800 dark:text-green-200">
                    ✅ Player Name: <strong>{playerName}</strong>
                  </p>
                  <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                    Player verified successfully
                  </p>
                </div>
              )}

              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                <div className="flex items-start space-x-2">
                  <MessageCircle className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                      Need help verifying your account?
                    </p>
                    <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                      Contact our support team on WhatsApp for assistance with account verification.
                    </p>
                    <Button 
                      size="sm" 
                      variant="link" 
                      className="text-blue-600 dark:text-blue-400 p-0 h-auto font-normal mt-1"
                      onClick={openWhatsAppSupport}
                    >
                      Contact Support
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Badge className="bg-purple-500">3</Badge>
                <span>Payment Methods</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3">
                {paymentMethods.map((method) => (
                  <Button
                    key={method.id}
                    variant={selectedPayment === method.id ? "default" : "outline"}
                    className="h-auto p-4 flex items-center justify-start space-x-3"
                    onClick={() => setSelectedPayment(method.id)}
                  >
                    <span className="text-2xl">{method.icon}</span>
                    <div className="text-left">
                      <p className="font-medium">{method.name}</p>
                      <p className="text-xs text-muted-foreground">{method.description}</p>
                    </div>
                  </Button>
                ))}
              </div>

              <Button 
                onClick={handleProceedToPayment}
                className="w-full mt-4"
                size="lg"
                disabled={!isNameChecked}
              >
                Proceed to Payment
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Product Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <p><strong>Category:</strong> {product.category || "Gaming"}</p>
                <p><strong>Type:</strong> Digital Top-up</p>
                <p><strong>Delivery:</strong> Instant (Auto delivery after payment)</p>
                <p><strong>Support:</strong> 24/7 Available</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
};

export default ProductDetails;