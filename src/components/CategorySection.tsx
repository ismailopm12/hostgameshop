import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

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
  product_variants?: { voucher_codes: { count: number }[] }[];
}

interface CategoryGroup {
  name: string;
  products: Product[];
}

const CategorySection = () => {
  const navigate = useNavigate();
  const [categoryGroups, setCategoryGroups] = useState<CategoryGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProductsByCategory();
  }, []);

  const fetchProductsByCategory = async () => {
    try {
      // First, get all unique categories
      const { data: categoriesData, error: categoriesError } = await supabase
        .from("products")
        .select("category")
        .eq("is_active", true)
        .neq("category", null)
        .neq("category", "")
        .order("category");

      if (categoriesError) throw categoriesError;

      // Get unique categories
      const uniqueCategories = Array.from(new Set(categoriesData.map(item => item.category)))
        .filter(Boolean) as string[];

      // Get all products with variants
      const { data: productsData, error: productsError } = await supabase
        .from("products")
        .select(`
          *,
          product_variants(
            voucher_codes(count)
          )
        `)
        .eq("is_active", true)
        .order("display_order", { ascending: true });

      if (productsError) throw productsError;

      // Group products by category
      const grouped: CategoryGroup[] = uniqueCategories.map(category => ({
        name: category,
        products: productsData.filter(product => product.category === category)
      }));

      // Add products without category to "Other" group
      const uncategorizedProducts = productsData.filter(product => !product.category);
      if (uncategorizedProducts.length > 0) {
        grouped.push({
          name: "Other Products",
          products: uncategorizedProducts
        });
      }

      setCategoryGroups(grouped);
    } catch (error) {
      console.error("Error fetching products by category:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const gradients = [
    "from-blue-500 to-cyan-500",
    "from-orange-500 to-red-500",
    "from-purple-500 to-pink-500",
    "from-green-500 to-emerald-500",
    "from-indigo-500 to-blue-500",
    "from-teal-500 to-cyan-500",
    "from-yellow-500 to-orange-500",
    "from-red-500 to-pink-500"
  ];

  if (isLoading) {
    return (
      <div className="py-12 bg-background">
        <div className="container mx-auto px-4 text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  if (categoryGroups.length === 0) {
    return (
      <div className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Products
            </h2>
            <p className="text-muted-foreground">No products available at the moment</p>
            <p className="text-sm text-muted-foreground mt-2">
              Admin can add products from the admin panel
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-background">
      <div className="container mx-auto px-4 space-y-16">
        {categoryGroups.map((group, groupIndex) => (
          <motion.div 
            key={group.name}
            className="space-y-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: groupIndex * 0.1 }}
            viewport={{ once: true }}
          >
            <div className="text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                {group.name.toUpperCase()}
              </h2>
              <div className="w-20 h-1 bg-gradient-to-r from-primary to-secondary mx-auto rounded-full"></div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {group.products.map((product, productIndex) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: productIndex * 0.05, duration: 0.3 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -10 }}
                >
                  <Card 
                    className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-0 overflow-hidden rounded-2xl"
                    onClick={() => navigate(`/product/${product.id}`)}
                  >
                    <CardContent className="p-0">
                      {product.image_url ? (
                        <div className="h-32 md:h-40 relative overflow-hidden">
                          <motion.img 
                            src={product.image_url} 
                            alt={product.name}
                            className="w-full h-full object-cover"
                            whileHover={{ scale: 1.05 }}
                            transition={{ duration: 0.3 }}
                          />
                        </div>
                      ) : (
                        <div className={`h-32 md:h-40 bg-gradient-to-br ${gradients[productIndex % gradients.length]} relative overflow-hidden`}>
                          <div className="absolute inset-0 opacity-20">
                            <div className="absolute top-2 right-2 w-8 h-8 border-2 border-white rounded-full"></div>
                            <div className="absolute bottom-2 left-2 w-6 h-6 border-2 border-white rounded-full"></div>
                          </div>
                          
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-16 h-16 md:w-20 md:h-20 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                              <div className="w-12 h-12 md:w-16 md:h-16 bg-white rounded-lg flex items-center justify-center">
                                <span className="text-2xl">🎮</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <div className="p-3 md:p-4 text-center">
                        <h3 className="font-semibold text-sm md:text-base text-foreground group-hover:text-primary transition-colors">
                          {product.name}
                        </h3>
                        {/* Show stock status if out of stock */}
                        {product.product_variants && product.product_variants.length > 0 && (
                          (() => {
                            // Calculate total available stock across all variants
                            const totalStock = product.product_variants.reduce((total, variant) => {
                              return total + (variant.voucher_codes?.[0]?.count || 0);
                            }, 0);
                            
                            if (totalStock === 0) {
                              return (
                                <p className="text-xs text-red-500 font-semibold mt-1 animate-pulse">Out of Stock</p>
                              );
                            }
                            return null;
                          })()
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CategorySection;