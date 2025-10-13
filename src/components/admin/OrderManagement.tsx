import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";

interface Order {
  id: string;
  user_id: string;
  product_variant_id: string;
  player_uid: string;
  player_name: string | null;
  whatsapp_number: string | null;
  quantity: number;
  total_amount: number;
  status: "pending" | "processing" | "completed" | "failed" | "refunded";
  payment_method: string;
  created_at: string;
  completed_at: string | null;
  profiles?: {
    email: string;
    full_name: string;
  };
  product_variants?: {
    name: string;
    products?: {
      name: string;
    };
  };
}

const OrderManagement = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          profiles(email, full_name),
          product_variants(name, products(name))
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setOrders((data as unknown as Order[]) || []);
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: "pending" | "processing" | "completed" | "failed" | "refunded") => {
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", orderId);

      if (error) throw error;
      toast({ title: "Order status updated" });
      fetchOrders();
    } catch (error: unknown) {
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

  return (
    <Card className="overflow-x-auto">
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl">Order Management</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs sm:text-sm">Order ID</TableHead>
                <TableHead className="text-xs sm:text-sm">Customer</TableHead>
                <TableHead className="text-xs sm:text-sm">Product</TableHead>
                <TableHead className="text-xs sm:text-sm">Player Info</TableHead>
                <TableHead className="text-xs sm:text-sm">Amount</TableHead>
                <TableHead className="text-xs sm:text-sm">Status</TableHead>
                <TableHead className="text-xs sm:text-sm">Date</TableHead>
                <TableHead className="text-xs sm:text-sm">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs py-2">{order.id.slice(0, 8)}</TableCell>
                  <TableCell className="text-xs sm:text-sm py-2">
                    <div className="max-w-[120px] truncate">
                      {order.profiles?.full_name || order.profiles?.email || "—"}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs sm:text-sm py-2">
                    <div className="max-w-[120px] truncate">
                      {order.product_variants?.products?.name} - {order.product_variants?.name}
                    </div>
                  </TableCell>
                  <TableCell className="py-2">
                    <div className="space-y-1">
                      <div className="text-xs max-w-[100px] truncate">UID: {order.player_uid}</div>
                      {order.player_name && (
                        <div className="text-xs text-muted-foreground max-w-[100px] truncate">Name: {order.player_name}</div>
                      )}
                      {order.whatsapp_number && (
                        <div className="text-xs text-muted-foreground max-w-[100px] truncate">WhatsApp: {order.whatsapp_number}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs sm:text-sm py-2">৳{order.total_amount}</TableCell>
                  <TableCell className="py-2">
                    <Badge
                      variant={
                        order.status === "completed"
                          ? "default"
                          : order.status === "failed"
                          ? "destructive"
                          : "secondary"
                      }
                      className="text-xs"
                    >
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs sm:text-sm py-2">{new Date(order.created_at).toLocaleDateString()}</TableCell>
                  <TableCell className="py-2">
                    <Select
                      value={order.status}
                      onValueChange={(value) => updateOrderStatus(order.id, value as "pending" | "processing" | "completed" | "failed" | "refunded")}
                    >
                      <SelectTrigger className="w-24 sm:w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                        <SelectItem value="refunded">Refunded</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderManagement;