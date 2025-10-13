import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Plus, Edit, Trash, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Category {
  name: string;
  description?: string;
  is_active: boolean;
  product_count: number;
}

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
  product_variants?: { count: number }[];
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
    category: string | null;
  };
  voucher_codes?: { count: number }[];
}

const CategoryManagement = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [activeTab, setActiveTab] = useState("categories"); // categories | products | stock
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    is_active: true,
  });
  const { toast } = useToast();

  useEffect(() => {
    console.log("CategoryManagement mounted");
    const loadData = async () => {
      try {
        console.log("Loading data in CategoryManagement");
        await Promise.all([
          fetchCategories(),
          fetchProducts(),
          fetchVariants()
        ]);
        console.log("Data loaded successfully in CategoryManagement");
      } catch (error) {
        console.error("Error loading data in CategoryManagement:", error);
        toast({
          title: "Error",
          description: "Failed to load dashboard data: " + (error as Error).message,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
    
    return () => {
      console.log("CategoryManagement unmounted");
    };
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("category")
        .neq("category", null)
        .neq("category", "")
        .order("category");

      if (error) throw error;

      // Get unique categories
      const uniqueCategories = Array.from(new Set(data.map(item => item.category)))
        .map(category => ({
          name: category || "",
          is_active: true, // Default to active
          product_count: data.filter(item => item.category === category).length
        }))
        .filter(category => category.name); // Filter out any empty names

      setCategories(uniqueCategories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast({
        title: "Error",
        description: "Failed to load categories: " + (error as Error).message,
        variant: "destructive",
      });
    }
  };

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select(`
          *,
          product_variants(count)
        `)
        .order("name");

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast({
        title: "Error",
        description: "Failed to load products",
        variant: "destructive",
      });
    }
  };

  const fetchVariants = async () => {
    try {
      const { data, error } = await supabase
        .from("product_variants")
        .select(`
          *,
          products(name, category),
          voucher_codes(count)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setVariants(data || []);
    } catch (error) {
      console.error("Error fetching variants:", error);
      toast({
        title: "Error",
        description: "Failed to load variants",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Info",
      description: "Categories are managed through the Products tab. Please go to Products to add/edit categories.",
    });
    setIsDialogOpen(false);
  };

  const handleDelete = async (categoryName: string) => {
    if (!confirm(`Are you sure you want to remove category "${categoryName}"? This will unset the category for all products.`)) return;
    
    try {
      // Update all products with this category to have null category
      const { error } = await supabase
        .from("products")
        .update({ category: null })
        .eq("category", categoryName);

      if (error) throw error;
      
      toast({ title: "Category removed successfully" });
      // Refresh data
      await Promise.all([
        fetchCategories(),
        fetchProducts(),
        fetchVariants()
      ]);
    } catch (error) {
      console.error("Error deleting category:", error);
      toast({
        title: "Error",
        description: "Failed to remove category: " + (error as Error).message,
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      is_active: true,
    });
    setEditingCategory(null);
  };

  const openEditDialog = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || "",
      is_active: category.is_active,
    });
    setIsDialogOpen(true);
  };

  // Filter products by selected category
  const filteredProducts = selectedCategory 
    ? products.filter(product => product.category === selectedCategory)
    : products;

  // Filter variants by selected category
  const filteredVariants = selectedCategory 
    ? variants.filter(variant => variant.products?.category === selectedCategory)
    : variants;

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category Selection */}
      <Card className="overflow-x-auto">
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Category Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            <Button 
              variant={activeTab === "categories" ? "default" : "outline"}
              onClick={() => setActiveTab("categories")}
              className="text-xs sm:text-sm px-2 sm:px-4"
            >
              Categories
            </Button>
            <Button 
              variant={activeTab === "products" ? "default" : "outline"}
              onClick={() => setActiveTab("products")}
              className="text-xs sm:text-sm px-2 sm:px-4"
            >
              Products by Category
            </Button>
            <Button 
              variant={activeTab === "stock" ? "default" : "outline"}
              onClick={() => setActiveTab("stock")}
              className="text-xs sm:text-sm px-2 sm:px-4"
            >
              Stock by Category
            </Button>
            
            <div className="ml-auto mt-2 sm:mt-0">
              <Select value={selectedCategory || ""} onValueChange={(value) => setSelectedCategory(value || null)}>
                <SelectTrigger className="w-full sm:w-[150px] md:w-[200px]">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.name} value={category.name}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Categories Tab */}
          {activeTab === "categories" && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Categories</h3>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={resetForm} disabled className="text-xs sm:text-sm px-2 sm:px-4">
                      <Plus className="h-4 w-4 mr-1 sm:mr-2" />
                      Add Category
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md mx-4 sm:mx-auto">
                    <DialogHeader>
                      <DialogTitle className="text-lg sm:text-xl">{editingCategory ? "Edit" : "Add"} Category</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <Label>Name</Label>
                        <Input
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          required
                          disabled
                        />
                        <p className="text-sm text-muted-foreground mt-1">
                          Categories are managed through the Products section
                        </p>
                      </div>
                      <div>
                        <Label>Description</Label>
                        <Textarea
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          disabled
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={formData.is_active}
                          onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                          disabled
                        />
                        <Label>Active</Label>
                      </div>
                      <Button type="submit" className="w-full" disabled>
                        {editingCategory ? "Update" : "Create"} Category
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
              
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Name</TableHead>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Products</TableHead>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Status</TableHead>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.length > 0 ? (
                      categories.map((category) => (
                        <TableRow key={category.name}>
                          <TableCell className="font-medium text-xs sm:text-sm px-2 py-2 max-w-[150px] sm:max-w-xs truncate">{category.name}</TableCell>
                          <TableCell className="text-xs sm:text-sm px-2 py-2">{category.product_count}</TableCell>
                          <TableCell className="px-2 py-2">
                            <Badge variant="default" className="text-xs">Active</Badge>
                          </TableCell>
                          <TableCell className="px-2 py-2">
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openEditDialog(category)}
                                disabled
                                className="h-8 w-8 p-0 sm:h-9 sm:w-9 sm:p-2"
                              >
                                <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDelete(category.name)}
                                className="h-8 w-8 p-0 sm:h-9 sm:w-9 sm:p-2"
                              >
                                <Trash className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8">
                          <p className="text-muted-foreground text-sm">
                            No categories found. Create products with categories in the Products section.
                          </p>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Products by Category Tab */}
          {activeTab === "products" && (
            <div>
              <h3 className="text-lg font-semibold mb-4">
                {selectedCategory ? `${selectedCategory} Products` : "All Products by Category"}
              </h3>
              
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Product</TableHead>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Category</TableHead>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Variants</TableHead>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell className="font-medium text-xs sm:text-sm px-2 py-2 max-w-[150px] sm:max-w-xs truncate">{product.name}</TableCell>
                          <TableCell className="text-xs sm:text-sm px-2 py-2">{product.category}</TableCell>
                          <TableCell className="text-xs sm:text-sm px-2 py-2">
                            {product.product_variants?.reduce((total, variant) => total + (variant.count || 0), 0) || 0}
                          </TableCell>
                          <TableCell className="px-2 py-2">
                            {product.is_active ? (
                              <Badge variant="default" className="text-xs">Active</Badge>
                            ) : (
                              <Badge variant="secondary" className="text-xs">Inactive</Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8">
                          <p className="text-muted-foreground text-sm">
                            {selectedCategory 
                              ? `No products found in category "${selectedCategory}".` 
                              : "No products found."}
                          </p>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Stock by Category Tab */}
          {activeTab === "stock" && (
            <div>
              <h3 className="text-lg font-semibold mb-4">
                {selectedCategory ? `${selectedCategory} Stock` : "Stock by Category"}
              </h3>
              
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Product</TableHead>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Variant</TableHead>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Category</TableHead>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Price</TableHead>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Stock</TableHead>
                      <TableHead className="text-xs sm:text-sm px-2 py-2">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredVariants.length > 0 ? (
                      filteredVariants.map((variant) => {
                        const stockCount = variant.voucher_codes?.[0]?.count || 0;
                        return (
                          <TableRow key={variant.id}>
                            <TableCell className="font-medium text-xs sm:text-sm px-2 py-2 max-w-[100px] sm:max-w-[150px] truncate">
                              {variant.products?.name}
                            </TableCell>
                            <TableCell className="text-xs sm:text-sm px-2 py-2 max-w-[100px] sm:max-w-[150px] truncate">{variant.name}</TableCell>
                            <TableCell className="text-xs sm:text-sm px-2 py-2 max-w-[100px] sm:max-w-[150px] truncate">{variant.products?.category}</TableCell>
                            <TableCell className="text-xs sm:text-sm px-2 py-2">৳{variant.price}</TableCell>
                            <TableCell className="px-2 py-2">
                              <Badge 
                                variant={stockCount > 10 ? "default" : stockCount > 0 ? "secondary" : "destructive"}
                                className="gap-1 text-xs"
                              >
                                <Package className="h-3 w-3" />
                                {stockCount}
                              </Badge>
                            </TableCell>
                            <TableCell className="px-2 py-2">
                              {variant.is_active ? (
                                <Badge variant="default" className="text-xs">Active</Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs">Inactive</Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          <p className="text-muted-foreground text-sm">
                            {selectedCategory 
                              ? `No stock found for category "${selectedCategory}".` 
                              : "No stock data found."}
                          </p>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CategoryManagement;