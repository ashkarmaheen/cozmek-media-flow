"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

export async function approveTask(taskId: string, note = "") {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc("review_task_submission", {
    p_task_id: taskId,
    p_decision: "approved",
    p_comment: note.trim() || null,
  });
  if (error) return { error: error.message };
  revalidatePath("/approvals"); revalidatePath("/tasks"); revalidatePath("/projects"); revalidatePath("/dashboard");
  return { success: true };
}

export async function requestTaskRevision(taskId: string, note: string) {
  if (!note.trim()) return { error: "Add revision instructions before submitting this request." };
  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc("review_task_submission", {
    p_task_id: taskId,
    p_decision: "revision_required",
    p_comment: note.trim(),
  });
  if (error) return { error: error.message };
  revalidatePath("/approvals"); revalidatePath("/tasks"); revalidatePath("/projects"); revalidatePath("/dashboard");
  return { success: true };
}
