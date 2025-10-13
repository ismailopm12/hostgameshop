import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface User {
  id: string;
  email: string;
  // Add other user properties as needed
}

interface UserRole {
  id: string;
  user_id: string;
  role: string;
  created_at: string;
}

const TestAdmin = () => {
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<UserRole[] | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        console.log("Session:", session);
        
        if (!session) {
          navigate("/auth");
          return;
        }

        setUser(session.user as User);

        // Check user roles
        const { data: userRoles, error } = await supabase
          .from("user_roles")
          .select("*")
          .eq("user_id", session.user.id);

        console.log("User roles:", userRoles);
        console.log("Roles error:", error);

        if (error) {
          console.error("Error fetching roles:", error);
        } else {
          setRoles(userRoles as UserRole[]);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <Card className="max-w-2xl mx-auto mt-8">
        <CardHeader>
          <CardTitle>Admin Test Page</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold">User Information:</h3>
              <pre className="bg-muted p-2 rounded text-sm overflow-auto">
                {JSON.stringify(user, null, 2)}
              </pre>
            </div>
            
            <div>
              <h3 className="font-semibold">User Roles:</h3>
              <pre className="bg-muted p-2 rounded text-sm overflow-auto">
                {roles ? JSON.stringify(roles, null, 2) : "No roles found"}
              </pre>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={() => navigate("/admin")}>
                Go to Admin Dashboard
              </Button>
              <Button variant="outline" onClick={() => navigate("/")}>
                Go Home
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TestAdmin;