import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface PaymentTransaction {
  id: string;
  order_id: string;
  amount: number;
  status: string;
  payment_method: string;
  payment_provider: string | null;
  transaction_id: string | null;
  created_at: string;
  user_id: string | null;
}

const PaymentManagement = () => {
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("transactions"); // methods | transactions

  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await fetchTransactions();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load payment data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      const { data, error } = await supabase
        .from("payments")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setTransactions(data || []);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Get unique payment methods from transactions
  const paymentMethods = Array.from(
    new Set(transactions.map(item => `${item.payment_method}-${item.payment_provider || ''}`))
  ).map(key => {
    const [method, provider] = key.split('-');
    return {
      id: key,
      name: method,
      provider: provider || method.toLowerCase(),
      is_active: true,
    };
  });

  return (
    <div className="space-y-6">
      {/* Payment Methods & Transactions Tabs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Payment Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            <Button 
              variant={activeTab === "methods" ? "default" : "outline"}
              onClick={() => setActiveTab("methods")}
              className="text-xs sm:text-sm"
            >
              Payment Methods
            </Button>
            <Button 
              variant={activeTab === "transactions" ? "default" : "outline"}
              onClick={() => setActiveTab("transactions")}
              className="text-xs sm:text-sm"
            >
              Transactions
            </Button>
          </div>

          {/* Payment Methods Tab */}
          {activeTab === "methods" && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Payment Methods</h3>
                <p className="text-sm text-muted-foreground">
                  Payment methods are automatically managed based on transactions.
                </p>
              </div>
              
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs sm:text-sm">Name</TableHead>
                      <TableHead className="text-xs sm:text-sm">Provider</TableHead>
                      <TableHead className="text-xs sm:text-sm">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paymentMethods.length > 0 ? (
                      paymentMethods.map((method) => (
                        <TableRow key={method.id}>
                          <TableCell className="font-medium text-xs sm:text-sm py-2">{method.name}</TableCell>
                          <TableCell className="text-xs sm:text-sm py-2 capitalize">{method.provider}</TableCell>
                          <TableCell className="py-2">
                            <Badge variant="default" className="text-xs">Active</Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center py-8">
                          <p className="text-muted-foreground text-sm">
                            No payment methods found. Payment methods are automatically created based on transactions.
                          </p>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Transactions Tab */}
          {activeTab === "transactions" && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Payment Transactions</h3>
              
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs sm:text-sm">Transaction ID</TableHead>
                      <TableHead className="text-xs sm:text-sm">Order ID</TableHead>
                      <TableHead className="text-xs sm:text-sm">User ID</TableHead>
                      <TableHead className="text-xs sm:text-sm">Amount</TableHead>
                      <TableHead className="text-xs sm:text-sm">Method</TableHead>
                      <TableHead className="text-xs sm:text-sm">Status</TableHead>
                      <TableHead className="text-xs sm:text-sm">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.length > 0 ? (
                      transactions.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell className="font-mono text-xs py-2 max-w-[100px] truncate">
                            {transaction.transaction_id || "N/A"}
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm py-2">
                            {transaction.order_id}
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm py-2">
                            {transaction.user_id || "N/A"}
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm py-2">৳{transaction.amount}</TableCell>
                          <TableCell className="text-xs sm:text-sm py-2 capitalize">
                            {transaction.payment_method}
                            {transaction.payment_provider && ` (${transaction.payment_provider})`}
                          </TableCell>
                          <TableCell className="py-2">
                            <Badge 
                              variant={
                                transaction.status === "completed" 
                                  ? "default" 
                                  : transaction.status === "pending" 
                                    ? "secondary" 
                                    : "destructive"
                              }
                              className="text-xs"
                            >
                              {transaction.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm py-2">
                            {new Date(transaction.created_at).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                          <p className="text-muted-foreground text-sm">
                            No payment transactions found.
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

export default PaymentManagement;