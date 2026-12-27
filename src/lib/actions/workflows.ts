"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";

const schema = z.object({ name: z.string().trim().min(3).max(120), description: z.string().max(2000).optional(), is_active: z.enum(["true", "false"]) });

export async function updateWorkflowTemplate(templateId: string, formData: FormData) {
  const { supabase } = await requireAdmin();
  if (!z.string().uuid().safeParse(templateId).success) return { error: "Invalid workflow template." };
  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Check the workflow details." };
  const { error } = await supabase.from("workflow_templates").update({ name: parsed.data.name, description: parsed.data.description || null, is_active: parsed.data.is_active === "true", updated_at: new Date().toISOString() }).eq("id", templateId);
  if (error) return { error: error.message };
  revalidatePath("/workflow"); revalidatePath("/projects");
  return { success: true };
}

export async function deleteWorkflowTemplate(templateId: string) {
  const { supabase } = await requireAdmin();
  if (!z.string().uuid().safeParse(templateId).success) return { error: "Invalid workflow template." };
  const { data: versions, error: versionError } = await supabase.from("workflow_template_versions").select("id").eq("template_id", templateId);
  if (versionError) return { error: versionError.message };
  const versionIds = (versions || []).map((version: any) => version.id);
  if (versionIds.length) {
    const { data: inUse, error: usageError } = await supabase.from("project_workflows").select("id").in("template_version_id", versionIds).limit(1);
    if (usageError) return { error: usageError.message };
    if (inUse?.length) return { error: "This workflow has been used by a project. Deactivate it instead to preserve project history." };
  }
  const { error } = await supabase.from("workflow_templates").delete().eq("id", templateId);
  if (error) return { error: error.message };
  revalidatePath("/workflow"); revalidatePath("/projects");
  return { success: true };
}
