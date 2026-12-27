"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth";

export async function markNotificationRead(notificationId: string) {
  const { supabase, profile } = await requireProfile();
  const { error } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", notificationId).eq("recipient_id", profile.id);
  if (error) return { error: error.message };
  revalidatePath("/notifications");
  return { success: true };
}

export async function markAllNotificationsRead() {
  const { supabase, profile } = await requireProfile();
  const { error } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("recipient_id", profile.id).is("read_at", null);
  if (error) return { error: error.message };
  revalidatePath("/notifications");
  return { success: true };
}
