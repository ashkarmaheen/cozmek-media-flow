import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { EmptyState, PageHeading, StatusPill } from "@/components/ui";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage() {
  const { supabase, profile } = await requireProfile();
  const today = new Date().toISOString().slice(0,10);
  const { data: tasks, error } = await supabase.from("tasks").select("id,title,status,due_date,priority,project:projects(title),assignees:task_assignees(profile:profiles!task_assignees_profile_id_fkey(id,full_name))").gte("due_date",today).order("due_date",{ascending:true}).limit(100);
  const visible = (tasks || []).filter((task:any)=>profile.is_admin || (task.assignees || []).some((a:any)=>a.profile?.id===profile.id));
  const grouped = visible.reduce((acc:Record<string,any[]>,task:any)=>{ const key=task.due_date; acc[key] ||= []; acc[key].push(task); return acc; },{});
  return <>
    <PageHeading eyebrow="SCHEDULE & DEADLINES" title="Calendar" description="A chronological view of upcoming task deadlines. Shoot and publishing events can join this timeline as their records are created." />
    {error && <div className="mb-5 text-[10px] text-red-300">Unable to load calendar records: {error.message}</div>}
    <div className="panel"><div className="flex items-center gap-2 border-b border-white/[.06] px-5 py-4 text-[11px] font-semibold"><CalendarDays size={14} className="text-[#b99cff]" /> Upcoming schedule <span className="ml-auto text-[9px] font-normal text-zinc-600">Next 100 task deadlines</span></div>{Object.keys(grouped).length ? <div className="divide-y divide-white/[.05]">{Object.entries(grouped).map(([date,items])=><div key={date} className="grid gap-3 px-5 py-4 sm:grid-cols-[130px_1fr]"><div><div className="text-[11px] font-semibold text-zinc-200">{formatDate(date)}</div><div className="mt-1 text-[9px] text-zinc-600">{items.length} task{items.length===1?"":"s"}</div></div><div className="space-y-2">{items.map((task:any)=><div key={task.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-white/[.06] bg-white/[.018] px-3 py-2.5"><div className="min-w-[160px] flex-1"><div className="text-[10px] font-semibold text-zinc-300">{task.title}</div><div className="mt-1 text-[9px] text-zinc-600">{task.project?.title || "Project"} · {(task.assignees||[]).map((a:any)=>a.profile?.full_name).filter(Boolean).join(", ") || "Unassigned"}</div></div><StatusPill status={task.status} /></div>)}</div></div>)}</div> : <EmptyState title="No upcoming deadlines" description="Task due dates will appear here when projects and workflow stages are set up." />}</div>
  </>;
}
