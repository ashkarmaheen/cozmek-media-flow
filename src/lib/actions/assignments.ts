"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

export async function assignTask(taskId: string, profileId: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc("assign_task", { p_task_id: taskId, p_profile_id: profileId });
  if (error) return { error: error.message };
  revalidatePath("/tasks"); revalidatePath("/dashboard");
  return { success: true };
}

export async function unassignTask(taskId: string, profileId: string) {
  const { supabase } = await requireAdmin();
  const { data: task, error: taskError } = await supabase.from("tasks").select("id,status").eq("id", taskId).maybeSingle();
  if (taskError) return { error: taskError.message };
  if (!task) return { error: "Task not found." };
  if (!["pending", "assigned"].includes(task.status)) return { error: "Only pending or assigned tasks can be unassigned. In-progress and submitted tasks must keep their history." };
  const { error } = await supabase.from("task_assignees").delete().eq("task_id", taskId).eq("profile_id", profileId);
  if (error) return { error: error.message };
  const { count, error: countError } = await supabase.from("task_assignees").select("id", { count: "exact", head: true }).eq("task_id", taskId);
  if (countError) return { error: countError.message };
  if (!count) {
    const { error: updateError } = await supabase.from("tasks").update({ status: "pending", updated_at: new Date().toISOString() }).eq("id", taskId);
    if (updateError) return { error: updateError.message };
  }
  revalidatePath("/tasks"); revalidatePath("/dashboard"); revalidatePath("/projects");
  return { success: true };
}
