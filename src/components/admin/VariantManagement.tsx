import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Plus, Edit, Trash, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Product {
  id: string;
  name: string;
}

interface Variant {
  id: string;
  product_id: string;
  name: string;
  description: string | null;
  price: number;
  stock_quantity: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  products?: {
    name: string;
  };
  voucher_codes?: { count: number }[];
}

const VariantManagement = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVariant, setEditingVariant] = useState<Variant | null>(null);
  const [formData, setFormData] = useState({
    product_id: "",
    name: "",
    description: "",
    price: "",
    stock_quantity: 0,
    is_active: true,
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchProducts();
    fetchVariants();
  }, []);

  const fetchProducts = async () => {
    const { data } = await supabase
      .from("products")
      .select("id, name")
      .eq("is_active", true)
      .order("name");
    setProducts(data || []);
  };

  const fetchVariants = async () => {
    try {
      const { data, error } = await supabase
        .from("product_variants")
        .select(`
          *,
          products(name),
          voucher_codes(count)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setVariants(data || []);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        price: parseFloat(formData.price),
      };

      if (editingVariant) {
        const { error } = await supabase
          .from("product_variants")
          .update(submitData)
          .eq("id", editingVariant.id);
        if (error) throw error;
        toast({ title: "Variant updated successfully" });
      } else {
        const { error } = await supabase
          .from("product_variants")
          .insert(submitData);
        if (error) throw error;
        toast({ title: "Variant created successfully" });
      }
      setIsDialogOpen(false);
      resetForm();
      fetchVariants();
    } catch (error) {
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure? This will also delete associated voucher codes.")) return;
    try {
      const { error } = await supabase
        .from("product_variants")
        .delete()
        .eq("id", id);
      if (error) throw error;
      toast({ title: "Variant deleted successfully" });
      fetchVariants();
    } catch (error) {
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      product_id: "",
      name: "",
      description: "",
      price: "",
      stock_quantity: 0,
      is_active: true,
    });
    setEditingVariant(null);
  };

  const openEditDialog = (variant: Variant) => {
    // Calculate actual stock from voucher codes
    const actualStock = variant.voucher_codes?.[0]?.count || 0;
    setEditingVariant(variant);
    setFormData({
      product_id: variant.product_id,
      name: variant.name,
      description: variant.description || "",
      price: variant.price.toString(),
      stock_quantity: actualStock,
      is_active: variant.is_active,
    });
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <Card className="overflow-x-auto">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <CardTitle className="text-lg sm:text-xl">Product Variants & Stock</CardTitle>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add Variant
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md mx-4">
            <DialogHeader>
              <DialogTitle className="text-lg">{editingVariant ? "Edit" : "Add"} Product Variant</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Product</Label>
                <Select
                  value={formData.product_id}
                  onValueChange={(value) => setFormData({ ...formData, product_id: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Variant Name</Label>
                <Input
                  placeholder="e.g., 100 Diamonds, Weekly Pass"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  placeholder="Variant details..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div>
                <Label>Price (৳)</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="150.00"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Stock Quantity (Available Vouchers)</Label>
                <Input
                  type="number"
                  value={formData.stock_quantity}
                  onChange={(e) => setFormData({ ...formData, stock_quantity: parseInt(e.target.value) || 0 })}
                  disabled
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Stock is automatically calculated from available voucher codes
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
                <Label>Active</Label>
              </div>
              <Button type="submit" className="w-full">
                {editingVariant ? "Update" : "Create"} Variant
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs sm:text-sm">Product</TableHead>
                <TableHead className="text-xs sm:text-sm">Variant</TableHead>
                <TableHead className="text-xs sm:text-sm">Price</TableHead>
                <TableHead className="text-xs sm:text-sm">Stock</TableHead>
                <TableHead className="text-xs sm:text-sm">Status</TableHead>
                <TableHead className="text-xs sm:text-sm">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {variants.map((variant) => {
                const stockCount = variant.voucher_codes?.[0]?.count || 0;
                return (
                  <TableRow key={variant.id}>
                    <TableCell className="text-xs sm:text-sm py-2 font-medium">
                      {variant.products?.name}
                    </TableCell>
                    <TableCell className="text-xs sm:text-sm py-2">{variant.name}</TableCell>
                    <TableCell className="text-xs sm:text-sm py-2">৳{variant.price}</TableCell>
                    <TableCell className="py-2">
                      <Badge 
                        variant={stockCount > 10 ? "default" : stockCount > 0 ? "secondary" : "destructive"}
                        className="gap-1 text-xs"
                      >
                        <Package className="h-3 w-3" />
                        {stockCount}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-2">
                      {variant.is_active ? (
                        <Badge variant="default" className="text-xs">Active</Badge>
                      ) : (
                        <Badge variant="secondary" className="text-xs">Inactive</Badge>
                      )}
                    </TableCell>
                    <TableCell className="py-2">
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditDialog(variant)}
                          className="h-8 w-8 p-0 sm:h-9 sm:w-9 sm:p-2"
                        >
                          <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(variant.id)}
                          className="h-8 w-8 p-0 sm:h-9 sm:w-9 sm:p-2"
                        >
                          <Trash className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {variants.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No variants found. Add your first variant to get started.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default VariantManagement;