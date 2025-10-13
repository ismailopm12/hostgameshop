import { supabase } from "@/integrations/supabase/client";

/**
 * Utility function to grant admin access to a user
 * This should only be used in development or by authorized personnel
 */
export const grantAdminAccess = async (userEmail: string) => {
  try {
    // Find user by email
    const { data: profiles, error: profileError } = await supabase
      .from("profiles")
      .select("id, email")
      .eq("email", userEmail)
      .single();

    if (profileError || !profiles) {
      throw new Error(`User not found with email: ${userEmail}`);
    }

    // Check if already admin
    const { data: existingRole } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", profiles.id)
      .eq("role", "admin")
      .maybeSingle();

    if (existingRole) {
      console.log(`User ${userEmail} already has admin privileges`);
      return { success: true, message: `User ${userEmail} already has admin privileges` };
    }

    // Grant admin role
    const { error: roleError } = await supabase
      .from("user_roles")
      .insert({ user_id: profiles.id, role: "admin" });

    if (roleError) throw roleError;

    console.log(`Admin role granted to ${userEmail}`);
    return { success: true, message: `Admin role granted to ${userEmail}` };
  } catch (error) {
    console.error("Error granting admin access:", error);
    return { success: false, message: (error as Error).message };
  }
};

/**
 * Utility function to check if a user has admin access
 */
export const checkAdminAccess = async (userEmail: string) => {
  try {
    // Find user by email
    const { data: profiles, error: profileError } = await supabase
      .from("profiles")
      .select("id, email")
      .eq("email", userEmail)
      .single();

    if (profileError || !profiles) {
      throw new Error(`User not found with email: ${userEmail}`);
    }

    // Check if user has admin role
    const { data: roles, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", profiles.id)
      .eq("role", "admin")
      .maybeSingle();

    if (roleError) throw roleError;

    return { 
      success: true, 
      isAdmin: !!roles,
      message: roles ? `${userEmail} has admin privileges` : `${userEmail} does not have admin privileges`
    };
  } catch (error) {
    console.error("Error checking admin access:", error);
    return { success: false, isAdmin: false, message: (error as Error).message };
  }
};