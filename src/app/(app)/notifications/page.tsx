import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { EmptyState, PageHeading } from "@/components/ui";
import { MarkAllRead, MarkOneRead } from "@/components/notification-actions";
import { formatDate, humanize } from "@/lib/utils";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const { supabase, profile } = await requireProfile();
  const { data: notifications, error } = await supabase.from("notifications").select("id,title,body,notification_type,entity_type,entity_id,read_at,created_at").eq("recipient_id",profile.id).order("created_at",{ascending:false}).limit(100);
  const unread=(notifications||[]).filter((n:any)=>!n.read_at).length;
  return <>
    <PageHeading eyebrow="ACTIVITY FEED" title="Notifications" description="Task assignments, review decisions and workflow handoffs for your account." action={unread>0?<MarkAllRead/>:undefined}/>
    {error && <div className="mb-4 text-[10px] text-red-300">Unable to load notifications: {error.message}</div>}
    <div className="panel"><div className="flex items-center gap-2 border-b border-white/[.06] px-5 py-4 text-[11px] font-semibold"><Bell size={14} className="text-[#b99cff]"/> Notification history <span className="ml-auto text-[9px] font-normal text-zinc-600">{unread} unread</span></div>{notifications?.length?<div className="divide-y divide-white/[.05]">{notifications.map((item:any)=><div key={item.id} className={`flex items-start gap-3 px-5 py-4 ${item.read_at?"opacity-60":""}`}><div className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${item.read_at?"bg-zinc-700":"bg-[#a77aff] shadow-[0_0_12px_rgba(167,122,255,.7)]"}`}/><div className="min-w-0 flex-1"><div className="text-[11px] font-semibold text-zinc-200">{item.title}</div><p className="mt-1 text-[10px] leading-5 text-zinc-500">{item.body || humanize(item.notification_type)}</p><div className="mt-1 text-[9px] text-zinc-700">{formatDate(item.created_at)} · {humanize(item.notification_type)}</div></div>{!item.read_at&&<MarkOneRead id={item.id}/>}</div>)}</div>:<EmptyState title="No notifications" description="When someone assigns a task or a workflow stage changes, you will see it here."/>}</div>
  </>;
}
