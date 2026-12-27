"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireProfile } from "@/lib/auth";
import { z } from "zod";

export async function updateTaskProgress(taskId: string, nextStatus: "in_progress") {
  const { supabase } = await requireProfile();
  const { error } = await supabase.rpc("transition_task", {
    p_task_id: taskId,
    p_next_status: nextStatus,
    p_comment: null,
  });
  if (error) return { error: error.message };
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function submitTask(taskId: string, note: string) {
  const { supabase } = await requireProfile();
  const { error } = await supabase.rpc("submit_task_for_review", {
    p_task_id: taskId,
    p_note: note.trim() || null,
  });
  if (error) return { error: error.message };
  revalidatePath("/tasks");
  revalidatePath("/approvals");
  revalidatePath("/dashboard");
  return { success: true };
}


const taskUpdateSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().max(5000).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  start_date: z.string().optional(),
  due_date: z.string().optional(),
});

export async function updateTaskDetails(taskId: string, formData: FormData) {
  const { supabase } = await requireAdmin();
  if (!z.string().uuid().safeParse(taskId).success) return { error: "Invalid task reference." };
  const parsed = taskUpdateSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Check the task details." };
  if (parsed.data.start_date && parsed.data.due_date && parsed.data.due_date < parsed.data.start_date) return { error: "The due date must be on or after the start date." };
  const { error } = await supabase.from("tasks").update({
    title: parsed.data.title,
    description: parsed.data.description || null,
    priority: parsed.data.priority,
    start_date: parsed.data.start_date || null,
    due_date: parsed.data.due_date || null,
    updated_at: new Date().toISOString(),
  }).eq("id", taskId);
  if (error) return { error: error.message };
  revalidatePath("/tasks"); revalidatePath("/projects"); revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteTask(taskId: string, confirmationTitle: string) {
  const { supabase, profile } = await requireAdmin();
  if (!z.string().uuid().safeParse(taskId).success) return { error: "Invalid task reference." };
  const { data: task, error: taskError } = await supabase.from("tasks").select("id,title,project_id").eq("id", taskId).maybeSingle();
  if (taskError) return { error: taskError.message };
  if (!task) return { error: "Task not found." };
  if (confirmationTitle.trim() !== task.title) return { error: "Type the task title exactly to confirm deletion." };

  const { data: attachments, error: attachmentError } = await supabase.from("task_attachments")
    .select("id,storage_path,file_versions: file_versions(storage_path)").eq("task_id", taskId);
  if (attachmentError) return { error: attachmentError.message };
  const storagePaths = (attachments || []).flatMap((item: any) => [item.storage_path, ...(item.file_versions || []).map((version: any) => version.storage_path)]).filter(Boolean);
  if (storagePaths.length) {
    const { error: storageError } = await supabase.storage.from("media-assets").remove(storagePaths);
    if (storageError) return { error: `Files could not be removed, so the task was kept: ${storageError.message}` };
  }
  await supabase.from("activity_logs").insert({
    actor_id: profile.id, action: "task_deleted", entity_type: "task", entity_id: taskId,
    project_id: task.project_id, task_id: taskId, metadata: { title: task.title },
  });
  const { error } = await supabase.from("tasks").delete().eq("id", taskId);
  if (error) return { error: error.message };
  revalidatePath("/tasks"); revalidatePath("/projects"); revalidatePath("/dashboard"); revalidatePath("/files"); revalidatePath("/approvals");
  return { success: true };
}
