import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  is_admin: boolean;
  is_active: boolean;
  role_id: string | null;
  department_id: string | null;
};

export async function getProfile() {
  const supabase = await createClient();
  if (!supabase) return { supabase: null, profile: null, error: "Supabase is not configured." };
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { supabase, profile: null, error: authError?.message || "Not signed in." };
  const { data, error } = await supabase.from("profiles")
    .select("id, full_name, email, avatar_url, is_admin, is_active, role_id, department_id")
    .eq("id", user.id).maybeSingle();
  if (error) return { supabase, profile: null, error: error.message };
  if (!data || !data.is_active) return { supabase, profile: null, error: "Your account is inactive or has not been provisioned." };
  return { supabase, profile: data as Profile, error: null };
}

export async function requireProfile() {
  const result = await getProfile();
  if (!result.profile) redirect("/login");
  return { supabase: result.supabase!, profile: result.profile };
}

export async function requireAdmin() {
  const result = await requireProfile();
  if (!result.profile.is_admin) redirect("/dashboard");
  return result;
}
