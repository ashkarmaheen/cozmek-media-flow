"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireProfile } from "@/lib/auth";

async function requireMarketingAccess() {
  const { supabase, profile } = await requireProfile();
  const { data, error } = await supabase.rpc("has_permission", { p_permission_key: "marketing.manage" });
  if (error || (!profile.is_admin && !data)) throw new Error("You do not have permission to manage marketing records.");
  return { supabase, profile };
}

const postSchema = z.object({
  title: z.string().trim().min(2).max(160),
  platform: z.enum(["instagram", "facebook", "linkedin", "youtube", "other"]),
  caption: z.string().max(5000).optional(),
  hashtags: z.string().max(1500).optional(),
  scheduled_at: z.string().optional(),
  campaign_id: z.string().optional(),
  task_id: z.string().optional(),
});

export async function createMarketingPost(formData: FormData) {
  const { supabase, profile } = await requireMarketingAccess();
  const parsed = postSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Check the content details." };
  const payload = parsed.data;
  const scheduledAt = payload.scheduled_at ? new Date(payload.scheduled_at) : null;
  if (scheduledAt && Number.isNaN(scheduledAt.getTime())) return { error: "Choose a valid publishing date and time." };
  const { error } = await supabase.from("social_media_posts").insert({
    title: payload.title,
    platform: payload.platform,
    caption: payload.caption || null,
    hashtags: (payload.hashtags || "").split(/[\s,]+/).map((tag) => tag.trim()).filter(Boolean).map((tag) => tag.startsWith("#") ? tag : `#${tag}`),
    scheduled_at: scheduledAt?.toISOString() || null,
    campaign_id: payload.campaign_id || null,
    task_id: payload.task_id || null,
    status: scheduledAt ? "scheduled" : "draft",
    created_by: profile.id,
  });
  if (error) return { error: error.message };
  revalidatePath("/marketing");
  return { success: true };
}

export async function markPostPublished(postId: string, publishedUrl: string, reach: string, engagement: string, views: string) {
  const { supabase, profile } = await requireMarketingAccess();
  const parsedUrl = z.string().url().safeParse(publishedUrl.trim());
  if (!parsedUrl.success) return { error: "Enter a valid published post URL." };
  const parseMetric = (value: string) => value.trim() ? Number.parseInt(value, 10) : null;
  const metrics = [reach, engagement, views].map(parseMetric);
  if (metrics.some((value) => value !== null && (!Number.isInteger(value) || value < 0))) return { error: "Performance metrics must be non-negative whole numbers." };
  const { error } = await supabase.from("social_media_posts").update({
    status: metrics.some((value) => value !== null) ? "performance_updated" : "published",
    published_url: parsedUrl.data,
    reach: metrics[0], engagement: metrics[1], views: metrics[2],
    updated_at: new Date().toISOString(),
  }).eq("id", postId);
  if (error) return { error: error.message };
  revalidatePath("/marketing");
  return { success: true };
}


export async function updateMarketingPost(postId: string, formData: FormData) {
  const { supabase, profile } = await requireProfile();
  const parsedAccess = await supabase.rpc("has_permission", { p_permission_key: "marketing.manage" });
  if (!profile.is_admin && (parsedAccess.error || !parsedAccess.data)) return { error: "You do not have permission to edit marketing records." };
  if (!z.string().uuid().safeParse(postId).success) return { error: "Invalid post reference." };
  const parsed = postSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Check the post details." };
  const scheduledAt = parsed.data.scheduled_at ? new Date(parsed.data.scheduled_at) : null;
  if (scheduledAt && Number.isNaN(scheduledAt.getTime())) return { error: "Choose a valid publishing date and time." };
  const { error } = await supabase.from("social_media_posts").update({
    title: parsed.data.title,
    platform: parsed.data.platform,
    caption: parsed.data.caption || null,
    hashtags: (parsed.data.hashtags || "").split(/[\s,]+/).map((tag) => tag.trim()).filter(Boolean).map((tag) => tag.startsWith("#") ? tag : `#${tag}`),
    scheduled_at: scheduledAt?.toISOString() || null,
    campaign_id: parsed.data.campaign_id || null,
    task_id: parsed.data.task_id || null,
    updated_at: new Date().toISOString(),
  }).eq("id", postId);
  if (error) return { error: error.message };
  revalidatePath("/marketing");
  return { success: true };
}

export async function deleteMarketingPost(postId: string) {
  const { supabase, profile } = await requireProfile();
  const { data: canManage, error: permissionError } = await supabase.rpc("has_permission", { p_permission_key: "marketing.manage" });
  if (!profile.is_admin && (permissionError || !canManage)) return { error: "You do not have permission to delete marketing records." };
  if (!z.string().uuid().safeParse(postId).success) return { error: "Invalid post reference." };
  const { error } = await supabase.from("social_media_posts").delete().eq("id", postId);
  if (error) return { error: error.message };
  revalidatePath("/marketing");
  return { success: true };
}


const campaignSchema = z.object({
  name: z.string().trim().min(2).max(160),
  description: z.string().max(4000).optional(),
  status: z.enum(["draft", "active", "scheduled", "completed", "cancelled"]),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
});

export async function createMarketingCampaign(formData: FormData) {
  const { supabase, profile } = await requireMarketingAccess();
  const parsed = campaignSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Check the campaign details." };
  if (parsed.data.start_date && parsed.data.end_date && parsed.data.end_date < parsed.data.start_date) return { error: "Campaign end date must be on or after the start date." };
  const { error } = await supabase.from("marketing_campaigns").insert({
    name: parsed.data.name, description: parsed.data.description || null, status: parsed.data.status,
    start_date: parsed.data.start_date || null, end_date: parsed.data.end_date || null, owner_id: profile.id,
  });
  if (error) return { error: error.message };
  revalidatePath("/marketing");
  return { success: true };
}

export async function updateMarketingCampaign(campaignId: string, formData: FormData) {
  const { supabase } = await requireMarketingAccess();
  if (!z.string().uuid().safeParse(campaignId).success) return { error: "Invalid campaign reference." };
  const parsed = campaignSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Check the campaign details." };
  if (parsed.data.start_date && parsed.data.end_date && parsed.data.end_date < parsed.data.start_date) return { error: "Campaign end date must be on or after the start date." };
  const { error } = await supabase.from("marketing_campaigns").update({
    name: parsed.data.name, description: parsed.data.description || null, status: parsed.data.status,
    start_date: parsed.data.start_date || null, end_date: parsed.data.end_date || null, updated_at: new Date().toISOString(),
  }).eq("id", campaignId);
  if (error) return { error: error.message };
  revalidatePath("/marketing");
  return { success: true };
}

export async function deleteMarketingCampaign(campaignId: string) {
  const { supabase } = await requireMarketingAccess();
  if (!z.string().uuid().safeParse(campaignId).success) return { error: "Invalid campaign reference." };
  const { error } = await supabase.from("marketing_campaigns").delete().eq("id", campaignId);
  if (error) return { error: error.message };
  revalidatePath("/marketing");
  return { success: true };
}
