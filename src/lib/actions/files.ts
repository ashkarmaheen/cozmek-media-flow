"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";

export async function deleteTaskAttachment(attachmentId: string) {
  const { supabase, profile } = await requireAdmin();
  if (!z.string().uuid().safeParse(attachmentId).success) return { error: "Invalid file reference." };
  const { data: attachment, error: readError } = await supabase.from("task_attachments")
    .select("id,file_name,storage_path,task_id,task:tasks(project_id),versions:file_versions(storage_path)")
    .eq("id", attachmentId).maybeSingle();
  if (readError) return { error: readError.message };
  if (!attachment) return { error: "File record not found." };
  const paths = [attachment.storage_path, ...((attachment as any).versions || []).map((v: any) => v.storage_path)].filter(Boolean);
  if (paths.length) {
    const { error } = await supabase.storage.from("media-assets").remove(paths);
    if (error) return { error: `The storage file could not be deleted: ${error.message}` };
  }
  const { error } = await supabase.from("task_attachments").delete().eq("id", attachmentId);
  if (error) return { error: error.message };
  const task = Array.isArray((attachment as any).task) ? (attachment as any).task[0] : (attachment as any).task;
  await supabase.from("activity_logs").insert({ actor_id: profile.id, action: "file_deleted", entity_type: "file", entity_id: attachmentId, project_id: task?.project_id || null, task_id: attachment.task_id, metadata: { file_name: attachment.file_name } });
  revalidatePath("/files"); revalidatePath("/tasks"); revalidatePath("/approvals");
  return { success: true };
}
