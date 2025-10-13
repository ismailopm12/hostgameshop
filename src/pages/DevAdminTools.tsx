import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { grantAdminAccess, checkAdminAccess } from "@/utils/grantAdminAccess";

const DevAdminTools = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [checkLoading, setCheckLoading] = useState(false);
  const [checkResult, setCheckResult] = useState<{ isAdmin: boolean; message: string } | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleGrantAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await grantAdminAccess(email);
      
      if (result.success) {
        toast({
          title: "Success!",
          description: result.message,
        });
        setEmail("");
      } else {
        toast({
          title: "Error",
          description: result.message,
          variant: "destructive",
        });
      }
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

  const handleCheckAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckLoading(true);
    setCheckResult(null);

    try {
      const result = await checkAdminAccess(email);
      
      if (result.success) {
        setCheckResult({ isAdmin: result.isAdmin, message: result.message });
        toast({
          title: "Check Complete",
          description: result.message,
        });
      } else {
        toast({
          title: "Error",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setCheckLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <CardTitle>Development Admin Tools</CardTitle>
          </div>
          <CardDescription>
            Tools for managing admin access during development
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-semibold">Grant Admin Access</h3>
            <form onSubmit={handleGrantAdmin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">User Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="user@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Grant Admin Role
              </Button>
            </form>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Check Admin Access</h3>
            <form onSubmit={handleCheckAdmin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="check-email">User Email</Label>
                <Input
                  id="check-email"
                  type="email"
                  placeholder="user@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" variant="outline" className="w-full" disabled={checkLoading}>
                {checkLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Check Admin Role
              </Button>
            </form>
            
            {checkResult && (
              <div className={`p-3 rounded-lg ${checkResult.isAdmin ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'}`}>
                <p className={`text-sm ${checkResult.isAdmin ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}`}>
                  {checkResult.message}
                </p>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button onClick={() => navigate("/admin")}>
              Go to Admin Dashboard
            </Button>
            <Button variant="outline" onClick={() => navigate("/")}>
              Back to Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DevAdminTools;