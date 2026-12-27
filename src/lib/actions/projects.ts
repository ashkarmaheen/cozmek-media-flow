"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";

const projectSchema = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().max(4000).optional(),
  category: z.string().min(1),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  start_date: z.string().min(1),
  due_date: z.string().min(1),
  workflow_version_id: z.string().uuid(),
});

export async function createProject(formData: FormData) {
  const { supabase, profile } = await requireAdmin();
  const parsed = projectSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Check the project details." };
  if (parsed.data.due_date < parsed.data.start_date) return { error: "The final deadline must be on or after the start date." };
  const { data, error } = await supabase.rpc("create_project_with_workflow", {
    p_project: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      category: parsed.data.category,
      priority: parsed.data.priority,
      start_date: parsed.data.start_date,
      due_date: parsed.data.due_date,
      created_by: profile.id,
    },
    p_workflow_version_id: parsed.data.workflow_version_id,
  });
  if (error) return { error: error.message };
  revalidatePath("/dashboard");
  revalidatePath("/projects");
  return { success: true, projectId: data as string };
}


const projectUpdateSchema = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().max(4000).optional(),
  category: z.string().min(1),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  start_date: z.string().min(1),
  due_date: z.string().min(1),
});

export async function updateProject(projectId: string, formData: FormData) {
  const { supabase } = await requireAdmin();
  if (!z.string().uuid().safeParse(projectId).success) return { error: "Invalid project reference." };
  const parsed = projectUpdateSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Check the project details." };
  if (parsed.data.due_date < parsed.data.start_date) return { error: "The final deadline must be on or after the start date." };
  const { error } = await supabase.from("projects").update({
    title: parsed.data.title,
    description: parsed.data.description || null,
    category: parsed.data.category,
    priority: parsed.data.priority,
    start_date: parsed.data.start_date,
    due_date: parsed.data.due_date,
    updated_at: new Date().toISOString(),
  }).eq("id", projectId);
  if (error) return { error: error.message };
  revalidatePath("/dashboard"); revalidatePath("/projects"); revalidatePath(`/projects/${projectId}`);
  return { success: true };
}

export async function deleteProject(projectId: string, confirmationTitle: string) {
  const { supabase, profile } = await requireAdmin();
  if (!z.string().uuid().safeParse(projectId).success) return { error: "Invalid project reference." };
  const { data: project, error: readError } = await supabase.from("projects").select("id,title").eq("id", projectId).maybeSingle();
  if (readError) return { error: readError.message };
  if (!project) return { error: "Project not found." };
  if (confirmationTitle.trim() !== project.title) return { error: "Type the project title exactly to confirm deletion." };
  await supabase.from("activity_logs").insert({
    actor_id: profile.id, action: "project_deleted", entity_type: "project", entity_id: projectId,
    project_id: projectId, metadata: { title: project.title },
  });
  const { error } = await supabase.from("projects").delete().eq("id", projectId);
  if (error) return { error: error.message };
  revalidatePath("/dashboard"); revalidatePath("/projects"); revalidatePath("/tasks"); revalidatePath("/approvals");
  return { success: true };
}
