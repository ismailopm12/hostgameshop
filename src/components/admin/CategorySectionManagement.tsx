import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Plus, Edit, Trash } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Category {
  name: string;
  description?: string;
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
}

const CategorySectionManagement = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    console.log("CategorySectionManagement mounted");
    loadData();
    return () => {
      console.log("CategorySectionManagement unmounted");
    };
  }, []);

  const loadData = async () => {
    try {
      console.log("Loading data in CategorySectionManagement");
      await Promise.all([
        fetchCategories(),
        fetchProducts()
      ]);
      console.log("Data loaded successfully in CategorySectionManagement");
    } catch (error) {
      console.error("Error loading data in CategorySectionManagement:", error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data: " + (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("category")
        .neq("category", null)
        .neq("category", "")
        .order("category");

      if (error) throw error;

      // Get unique categories with product counts
      const categoryMap = new Map<string, number>();
      data.forEach(item => {
        if (item.category) {
          categoryMap.set(item.category, (categoryMap.get(item.category) || 0) + 1);
        }
      });

      const uniqueCategories = Array.from(categoryMap.entries()).map(([name, product_count]) => ({
        name,
        product_count
      }));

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
        .select("*")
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast({
        title: "Error",
        description: "Category name is required",
        variant: "destructive",
      });
      return;
    }

    try {
      // Check if category already exists
      const existingCategory = categories.find(c => c.name.toLowerCase() === formData.name.toLowerCase());
      if (existingCategory && !editingCategory) {
        toast({
          title: "Error",
          description: "Category already exists",
          variant: "destructive",
        });
        return;
      }

      // In this component, we don't directly create categories in the database
      // Categories are created by assigning them to products
      // We'll show an info message to guide the user
      toast({
        title: "Info",
        description: "Categories are created by assigning them to products in the Products section.",
      });
      
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error handling category:", error);
      toast({
        title: "Error",
        description: "Failed to process category",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (categoryName: string) => {
    if (!confirm(`Are you sure you want to delete category "${categoryName}"? This will only remove the category grouping, not the products.`)) return;
    
    try {
      // Remove category from all products
      const { error } = await supabase
        .from("products")
        .update({ category: null })
        .eq("category", categoryName);

      if (error) throw error;
      
      toast({ title: "Category deleted successfully" });
      // Refresh data
      await loadData();
    } catch (error) {
      console.error("Error deleting category:", error);
      toast({
        title: "Error",
        description: "Failed to delete category: " + (error as Error).message,
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
    });
    setEditingCategory(null);
  };

  const openEditDialog = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || "",
    });
    setIsDialogOpen(true);
  };

  // Filter products by selected category
  const filteredProducts = selectedCategory 
    ? products.filter(product => product.category === selectedCategory)
    : products;

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category Management */}
      <Card className="overflow-x-auto">
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Category Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            <h3 className="text-lg font-semibold">Categories</h3>
            <div className="ml-auto">
              <Dialog open={isDialogOpen} onOpenChange={(open) => {
                setIsDialogOpen(open);
                if (!open) resetForm();
              }}>
                <DialogTrigger asChild>
                  <Button onClick={resetForm} className="text-xs sm:text-sm px-2 sm:px-4">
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
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={3}
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      {editingCategory ? "Update" : "Create"} Category
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs sm:text-sm px-2 py-2">Name</TableHead>
                  <TableHead className="text-xs sm:text-sm px-2 py-2">Products</TableHead>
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
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditDialog(category)}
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
                    <TableCell colSpan={3} className="text-center py-8">
                      <p className="text-muted-foreground text-sm">
                        No categories found. Add a new category to get started.
                      </p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Products by Category */}
      <Card className="overflow-x-auto">
        <CardHeader>
          <CardTitle>Products by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Select value={selectedCategory || ""} onValueChange={(value) => setSelectedCategory(value || null)}>
              <SelectTrigger className="w-full sm:w-[150px] md:w-[200px]">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.name} value={category.name}>
                    {category.name} ({category.product_count})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs sm:text-sm px-2 py-2">Product</TableHead>
                  <TableHead className="text-xs sm:text-sm px-2 py-2">Category</TableHead>
                  <TableHead className="text-xs sm:text-sm px-2 py-2">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium text-xs sm:text-sm px-2 py-2 max-w-[150px] sm:max-w-xs truncate">{product.name}</TableCell>
                      <TableCell className="px-2 py-2">
                        {product.category ? (
                          <Badge variant="default" className="text-xs">{product.category}</Badge>
                        ) : (
                          <Badge variant="secondary" className="text-xs">Uncategorized</Badge>
                        )}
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
                    <TableCell colSpan={3} className="text-center py-8">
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
        </CardContent>
      </Card>
    </div>
  );
};

export default CategorySectionManagement;