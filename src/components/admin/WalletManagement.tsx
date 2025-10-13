import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Plus, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface User {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  balance: number | null;
}

interface WalletTransaction {
  id: string;
  user_id: string;
  amount: number;
  transaction_type: "credit" | "debit";
  payment_method: string;
  status: string;
  created_at: string;
  description: string | null;
}

interface PaymentData {
  id: string;
  user_id: string;
  amount: number;
  payment_method: string;
  payment_provider: string | null;
  status: string;
  order_id: string;
  transaction_id: string | null;
  created_at: string;
}

const WalletManagement = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("users"); // users | transactions
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    user_id: "",
    amount: "",
    transaction_type: "credit" as "credit" | "debit",
    payment_method: "admin_adjustment",
    description: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await Promise.all([
        fetchUsers(),
        fetchTransactions()
      ]);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load wallet data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, email, full_name, phone, balance")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const { data, error } = await supabase
        .from("payments")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      // Transform payment data to wallet transaction format
      const walletTransactions: WalletTransaction[] = data?.map((payment: PaymentData) => ({
        id: payment.id,
        user_id: payment.user_id || "",
        amount: Math.abs(payment.amount),
        transaction_type: payment.amount >= 0 ? "credit" : "debit",
        payment_method: payment.payment_method,
        status: payment.status || "",
        created_at: payment.created_at || "",
        description: payment.payment_method === "uddokta" ? "Uddokta Pay" : "Admin Adjustment",
      })) || [];

      setTransactions(walletTransactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.user_id || !formData.amount) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive",
      });
      return;
    }

    const amount = parseFloat(formData.amount);
    if (isNaN(amount)) {
      toast({
        title: "Error",
        description: "Please enter a valid amount",
        variant: "destructive",
      });
      return;
    }

    try {
      // Get current user balance
      const { data: userData, error: userError } = await supabase
        .from("profiles")
        .select("balance")
        .eq("id", formData.user_id)
        .single();

      if (userError) throw userError;

      const currentBalance = userData?.balance || 0;
      const newBalance = formData.transaction_type === "credit" 
        ? currentBalance + amount 
        : currentBalance - amount;

      // Update user balance
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ balance: newBalance })
        .eq("id", formData.user_id);

      if (updateError) throw updateError;

      // Create payment record
      const { error: paymentError } = await supabase
        .from("payments")
        .insert({
          user_id: formData.user_id,
          amount: formData.transaction_type === "credit" ? amount : -amount,
          payment_method: formData.payment_method,
          status: "completed",
          order_id: "wallet_adjustment_" + Date.now(),
        });

      if (paymentError) throw paymentError;

      toast({ title: "Wallet updated successfully" });
      setIsDialogOpen(false);
      resetForm();
      loadData();
    } catch (error) {
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  };

  const handleUddoktaPayment = async (userId: string, amount: number) => {
    try {
      // In a real implementation, this would integrate with Uddokta Pay API
      // For now, we'll simulate the process
      toast({
        title: "Uddokta Pay Integration",
        description: "In a production environment, this would redirect to Uddokta Pay for payment processing.",
      });
      
      // Simulate successful payment
      setTimeout(async () => {
        // Update user balance
        const { data: userData, error: userError } = await supabase
          .from("profiles")
          .select("balance")
          .eq("id", userId)
          .single();

        if (!userError) {
          const currentBalance = userData?.balance || 0;
          const newBalance = currentBalance + amount;

          const { error: updateError } = await supabase
            .from("profiles")
            .update({ balance: newBalance })
            .eq("id", userId);

          if (!updateError) {
            // Create payment record
            await supabase
              .from("payments")
              .insert({
                user_id: userId,
                amount: amount,
                payment_method: "uddokta",
                status: "completed",
                order_id: "uddokta_payment_" + Date.now(),
              });
            
            toast({ title: "Payment successful", description: `৳${amount} added to user's wallet` });
            loadData();
          }
        }
      }, 1500);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process Uddokta payment",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      user_id: "",
      amount: "",
      transaction_type: "credit",
      payment_method: "admin_adjustment",
      description: "",
    });
  };

  const filteredTransactions = selectedUser 
    ? transactions.filter(transaction => transaction.user_id === selectedUser)
    : transactions;

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Wallet Management Tabs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Wallet Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            <Button 
              variant={activeTab === "users" ? "default" : "outline"}
              onClick={() => setActiveTab("users")}
              className="text-xs sm:text-sm"
            >
              Users
            </Button>
            <Button 
              variant={activeTab === "transactions" ? "default" : "outline"}
              onClick={() => setActiveTab("transactions")}
              className="text-xs sm:text-sm"
            >
              Transactions
            </Button>
          </div>

          {/* Users Tab */}
          {activeTab === "users" && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">User Wallets</h3>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={resetForm} className="text-xs sm:text-sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Adjust Wallet
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md mx-4">
                    <DialogHeader>
                      <DialogTitle className="text-lg">Adjust User Wallet</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <Label>User</Label>
                        <Select
                          value={formData.user_id}
                          onValueChange={(value) => setFormData({ ...formData, user_id: value })}
                          required
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select user" />
                          </SelectTrigger>
                          <SelectContent>
                            {users.map((user) => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.full_name || user.email} (৳{user.balance || 0})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Amount</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={formData.amount}
                          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                          required
                          placeholder="Enter amount"
                        />
                      </div>
                      <div>
                        <Label>Transaction Type</Label>
                        <Select
                          value={formData.transaction_type}
                          onValueChange={(value) => setFormData({ ...formData, transaction_type: value as "credit" | "debit" })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="credit">Credit (Add)</SelectItem>
                            <SelectItem value="debit">Debit (Remove)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Payment Method</Label>
                        <Select
                          value={formData.payment_method}
                          onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin_adjustment">Admin Adjustment</SelectItem>
                            <SelectItem value="uddokta">Uddokta Pay</SelectItem>
                            <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                            <SelectItem value="cash">Cash</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Description</Label>
                        <Input
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          placeholder="Enter description (optional)"
                        />
                      </div>
                      <Button type="submit" className="w-full">
                        Process Transaction
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
              
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs sm:text-sm">User</TableHead>
                      <TableHead className="text-xs sm:text-sm">Email</TableHead>
                      <TableHead className="text-xs sm:text-sm">Phone</TableHead>
                      <TableHead className="text-xs sm:text-sm">Balance</TableHead>
                      <TableHead className="text-xs sm:text-sm">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.length > 0 ? (
                      users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium text-xs sm:text-sm py-2">
                            {user.full_name || "N/A"}
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm py-2">{user.email}</TableCell>
                          <TableCell className="text-xs sm:text-sm py-2">{user.phone || "N/A"}</TableCell>
                          <TableCell className="text-xs sm:text-sm py-2">৳{user.balance || 0}</TableCell>
                          <TableCell className="py-2">
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setFormData({
                                    ...formData,
                                    user_id: user.id,
                                    transaction_type: "credit",
                                    payment_method: "uddokta"
                                  });
                                  handleUddoktaPayment(user.id, 100); // Default 100 for demo
                                }}
                                className="h-8 px-2 text-xs"
                              >
                                <CreditCard className="h-3 w-3 mr-1" />
                                Uddokta Pay
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setFormData({
                                    ...formData,
                                    user_id: user.id,
                                    transaction_type: "credit"
                                  });
                                  setIsDialogOpen(true);
                                }}
                                className="h-8 px-2 text-xs"
                              >
                                Adjust
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          <p className="text-muted-foreground text-sm">
                            No users found.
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
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Wallet Transactions</h3>
                <div className="w-48">
                  <Select value={selectedUser || "all"} onValueChange={(value) => setSelectedUser(value === "all" ? null : value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by user" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.full_name || user.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs sm:text-sm">User ID</TableHead>
                      <TableHead className="text-xs sm:text-sm">Amount</TableHead>
                      <TableHead className="text-xs sm:text-sm">Type</TableHead>
                      <TableHead className="text-xs sm:text-sm">Method</TableHead>
                      <TableHead className="text-xs sm:text-sm">Status</TableHead>
                      <TableHead className="text-xs sm:text-sm">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.length > 0 ? (
                      filteredTransactions.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell className="text-xs sm:text-sm py-2">
                            {transaction.user_id}
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm py-2">
                            ৳{Math.abs(transaction.amount)}
                          </TableCell>
                          <TableCell className="py-2">
                            <Badge 
                              variant={transaction.transaction_type === "credit" ? "default" : "destructive"}
                              className="text-xs"
                            >
                              {transaction.transaction_type === "credit" ? "Credit" : "Debit"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm py-2 capitalize">
                            {transaction.payment_method}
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
                        <TableCell colSpan={6} className="text-center py-8">
                          <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                          <p className="text-muted-foreground text-sm">
                            No wallet transactions found.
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

export default WalletManagement;