"use server";

import { revalidatePath } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";

const inviteSchema = z.object({
  full_name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  role_id: z.string().uuid(),
  department_id: z.string().uuid(),
});

const directorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional(),
});

function getAdminAuthClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Team invitations require SUPABASE_SERVICE_ROLE_KEY to be configured on the server.");
  }
  return createSupabaseClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function inviteTeamMember(formData: FormData) {
  await requireAdmin();
  const parsed = inviteSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Check the invitation details." };

  try {
    const admin = getAdminAuthClient();
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const redirectTo = new URL("/auth/callback", baseUrl).toString();
    const { data, error } = await admin.auth.admin.inviteUserByEmail(parsed.data.email, {
      data: { full_name: parsed.data.full_name },
      redirectTo,
    });
    if (error) return { error: error.message };
    if (!data.user) return { error: "Supabase did not return an invited user." };

    // The auth.users trigger creates the profile. Set the selected dynamic role
    // and department using the server-only service client immediately afterward.
    const { error: profileError } = await admin.from("profiles").update({
      full_name: parsed.data.full_name,
      role_id: parsed.data.role_id,
      department_id: parsed.data.department_id,
      is_active: true,
    }).eq("id", data.user.id);
    if (profileError) return { error: `The invite was sent, but the profile could not be configured: ${profileError.message}` };

    revalidatePath("/team");
    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Unable to invite this team member." };
  }
}

export async function updateTeamMember(formData: FormData) {
  const { supabase } = await requireAdmin();
  const memberId = String(formData.get("member_id") || "");
  const isActive = String(formData.get("is_active") || "") === "true";
  const roleId = String(formData.get("role_id") || "");
  const departmentId = String(formData.get("department_id") || "");
  const fullName = String(formData.get("full_name") || "").trim();
  if (!z.string().uuid().safeParse(memberId).success || !z.string().uuid().safeParse(roleId).success || !z.string().uuid().safeParse(departmentId).success || !z.string().min(2).max(100).safeParse(fullName).success) {
    return { error: "Enter a valid name and select a valid team member, role and department." };
  }

  const { data, error } = await supabase.from("profiles").update({
    full_name: fullName,
    role_id: roleId,
    department_id: departmentId,
    is_active: isActive,
    updated_at: new Date().toISOString(),
  }).eq("id", memberId).eq("is_admin", false).select("id").maybeSingle();
  if (error) return { error: error.message };
  if (!data) return { error: "This employee was not found or cannot be edited from this screen." };
  revalidatePath("/team");
  revalidatePath("/tasks");
  return { success: true };
}

export async function createTeamDirectoryItem(formData: FormData) {
  const { supabase } = await requireAdmin();
  const kind = String(formData.get("kind") || "");
  if (kind !== "role" && kind !== "department") return { error: "Choose a valid directory type." };
  const parsed = directorySchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Check the name and description." };
  const table = kind === "role" ? "roles" : "departments";
  const { error } = await supabase.from(table).insert({
    name: parsed.data.name,
    description: parsed.data.description || null,
  });
  if (error) return { error: error.code === "23505" ? `A ${kind} with that name already exists.` : error.message };
  revalidatePath("/team");
  return { success: true };
}


export async function updateTeamDirectoryItem(formData: FormData) {
  const { supabase } = await requireAdmin();
  const kind = String(formData.get("kind") || "");
  const id = String(formData.get("directory_id") || "");
  if (kind !== "role" && kind !== "department") return { error: "Choose a valid directory type." };
  if (!z.string().uuid().safeParse(id).success) return { error: "Invalid directory item." };
  const parsed = directorySchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Check the name and description." };
  const table = kind === "role" ? "roles" : "departments";
  const { error } = await supabase.from(table).update({ name: parsed.data.name, description: parsed.data.description || null, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) return { error: error.code === "23505" ? `A ${kind} with that name already exists.` : error.message };
  revalidatePath("/team");
  return { success: true };
}

export async function deleteTeamDirectoryItem(kind: "role" | "department", id: string) {
  const { supabase } = await requireAdmin();
  if ((kind !== "role" && kind !== "department") || !z.string().uuid().safeParse(id).success) return { error: "Invalid directory item." };
  const table = kind === "role" ? "roles" : "departments";
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/team"); revalidatePath("/tasks");
  return { success: true };
}

export async function setTeamMemberActive(memberId: string, active: boolean) {
  const { supabase, profile } = await requireAdmin();
  if (!z.string().uuid().safeParse(memberId).success) return { error: "Invalid team member." };
  if (memberId === profile.id) return { error: "You cannot deactivate your own administrator account." };
  const { data, error } = await supabase.from("profiles").update({ is_active: active, updated_at: new Date().toISOString() })
    .eq("id", memberId).eq("is_admin", false).select("id").maybeSingle();
  if (error) return { error: error.message };
  if (!data) return { error: "Employee not found or administrator accounts cannot be changed here." };
  revalidatePath("/team"); revalidatePath("/tasks"); revalidatePath("/dashboard");
  return { success: true };
}
