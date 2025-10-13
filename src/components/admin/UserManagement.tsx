import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Shield, ShieldOff } from "lucide-react";

interface UserRole {
  id: string;
  user_id: string;
  role: string;
  created_at: string;
}

interface User {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  balance: number;
  created_at: string;
  updated_at: string;
  user_roles: UserRole[];
}

const UserManagement = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select(`
          *,
          user_roles(role)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setUsers(data || []);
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

  const toggleAdmin = async (userId: string, currentRoles: UserRole[]) => {
    try {
      const isAdmin = currentRoles.some((r) => r.role === "admin");

      if (isAdmin) {
        const { error } = await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", userId)
          .eq("role", "admin");
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("user_roles")
          .insert({ user_id: userId, role: "admin" });
        if (error) throw error;
      }

      toast({
        title: "Success",
        description: `Admin role ${isAdmin ? "removed" : "granted"}`,
      });
      fetchUsers();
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
        <CardTitle className="text-lg sm:text-xl">User Management</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs sm:text-sm">Email</TableHead>
                <TableHead className="text-xs sm:text-sm">Name</TableHead>
                <TableHead className="text-xs sm:text-sm">Phone</TableHead>
                <TableHead className="text-xs sm:text-sm">Balance</TableHead>
                <TableHead className="text-xs sm:text-sm">Roles</TableHead>
                <TableHead className="text-xs sm:text-sm">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="text-xs sm:text-sm py-2">
                    <div className="max-w-[150px] truncate">{user.email}</div>
                  </TableCell>
                  <TableCell className="text-xs sm:text-sm py-2">
                    <div className="max-w-[100px] truncate">{user.full_name || "—"}</div>
                  </TableCell>
                  <TableCell className="text-xs sm:text-sm py-2">
                    <div className="max-w-[100px] truncate">{user.phone || "—"}</div>
                  </TableCell>
                  <TableCell className="text-xs sm:text-sm py-2">৳{user.balance}</TableCell>
                  <TableCell className="py-2">
                    <div className="flex flex-wrap gap-1">
                      {user.user_roles.map((role, idx) => (
                        <Badge key={idx} variant={role.role === "admin" ? "default" : "secondary"} className="text-xs">
                          {role.role}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="py-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleAdmin(user.id, user.user_roles)}
                      className="text-xs sm:text-sm h-8 px-2"
                    >
                      {user.user_roles.some((r) => r.role === "admin") ? (
                        <>
                          <ShieldOff className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                          <span className="hidden sm:inline">Remove Admin</span>
                          <span className="sm:hidden">Remove</span>
                        </>
                      ) : (
                        <>
                          <Shield className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                          <span className="hidden sm:inline">Make Admin</span>
                          <span className="sm:hidden">Admin</span>
                        </>
                      )}
                    </Button>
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

export default UserManagement;