import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Plus, Package } from "lucide-react";

interface Voucher {
  id: string;
  product_variant_id: string;
  code: string;
  status: string;
  created_at: string;
  product_variants?: {
    name: string;
    products?: {
      name: string;
    };
  };
}

interface Variant {
  id: string;
  name: string;
  product_id: string;
  products: {
    name: string;
    category: string;
  };
}

const VoucherManagement = () => {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    product_variant_id: "",
    code: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchVouchers();
    fetchVariants();
  }, []);

  const fetchVouchers = async () => {
    try {
      const { data, error } = await supabase
        .from("voucher_codes")
        .select(`
          *,
          product_variants(name, products(name))
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setVouchers(data || []);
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

  const fetchVariants = async () => {
    try {
      const { data, error } = await supabase
        .from("product_variants")
        .select("*, products(name, category)");

      if (error) throw error;
      
      // Show all variants, not just Gift Card products
      setVariants(data || []);
    } catch (error) {
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from("voucher_codes").insert(formData);
      if (error) throw error;
      toast({ title: "Voucher code added successfully" });
      setIsDialogOpen(false);
      setFormData({ product_variant_id: "", code: "" });
      fetchVouchers();
    } catch (error) {
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Group vouchers by product for better display
  const vouchersByProduct = vouchers.reduce((acc, voucher) => {
    const productName = voucher.product_variants?.products?.name || "Unknown Product";
    const variantName = voucher.product_variants?.name || "Unknown Variant";
    const key = `${productName} - ${variantName}`;
    
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(voucher);
    return acc;
  }, {} as Record<string, Voucher[]>);

  return (
    <Card className="overflow-x-auto">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <CardTitle className="text-lg sm:text-xl">Voucher Code Management</CardTitle>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add Voucher Code
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md mx-4">
            <DialogHeader>
              <DialogTitle className="text-lg">Add Voucher Code</DialogTitle>
              <p className="text-sm text-muted-foreground">
                Add voucher codes to any product variant
              </p>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Product Variant</Label>
                <Select
                  value={formData.product_variant_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, product_variant_id: value })
                  }
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select product variant" />
                  </SelectTrigger>
                  <SelectContent>
                    {variants.map((variant) => (
                      <SelectItem key={variant.id} value={variant.id}>
                        {variant.products.name} - {variant.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Voucher Code</Label>
                <Input
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                  placeholder="Enter voucher code"
                />
              </div>
              <Button type="submit" className="w-full">
                Add Voucher Code
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {Object.entries(vouchersByProduct).map(([productName, productVouchers]) => (
            <div key={productName} className="border rounded-lg">
              <div className="bg-muted px-4 py-2 rounded-t-lg">
                <h3 className="font-medium text-sm sm:text-base">{productName}</h3>
                <p className="text-xs text-muted-foreground">
                  {productVouchers.length} voucher{productVouchers.length !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="p-2">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {productVouchers.map((voucher) => (
                    <div 
                      key={voucher.id} 
                      className="border rounded p-2 flex flex-col items-center"
                    >
                      <Badge
                        variant={
                          voucher.status === "available"
                            ? "default"
                            : voucher.status === "delivered"
                            ? "secondary"
                            : "outline"
                        }
                        className="text-xs mb-1"
                      >
                        {voucher.status}
                      </Badge>
                      <code className="text-xs font-mono text-center break-all">
                        {voucher.code}
                      </code>
                      <span className="text-xs text-muted-foreground mt-1">
                        {new Date(voucher.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
          
          {Object.keys(vouchersByProduct).length === 0 && (
            <div className="text-center py-8">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                No voucher codes found. Add your first voucher code to get started.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default VoucherManagement;