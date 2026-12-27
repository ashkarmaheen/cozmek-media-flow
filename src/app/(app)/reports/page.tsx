import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BarChart3, Clock3, Repeat2, Target } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { EmptyState, PageHeading, Panel, StatCard } from "@/components/ui";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage() {
  const { supabase, profile } = await requireProfile();
  if (!profile.is_admin) redirect("/dashboard");
  const [projects, completed, tasks, overdue, revisions, approved] = await Promise.all([
    supabase.from("projects").select("id",{count:"exact",head:true}),
    supabase.from("projects").select("id",{count:"exact",head:true}).eq("status","completed"),
    supabase.from("tasks").select("id",{count:"exact",head:true}),
    supabase.from("tasks").select("id",{count:"exact",head:true}).lt("due_date",new Date().toISOString().slice(0,10)).not("status","in","(approved,completed,cancelled)"),
    supabase.from("approvals").select("id",{count:"exact",head:true}).eq("status","revision_required"),
    supabase.from("approvals").select("id",{count:"exact",head:true}).eq("status","approved"),
  ]);
  const total = projects.count || 0;
  const completeRate = total ? Math.round(((completed.count || 0)/total)*100) : 0;
  return <>
    <PageHeading eyebrow="OPERATIONS INTELLIGENCE" title="Reports & analytics" description="Use workload, completion and revision signals together. Task counts alone are not a measure of individual performance." />
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4"><StatCard label="Project completion" value={`${completeRate}%`} hint="Projects completed" icon={Target} tone="green" /><StatCard label="Tasks recorded" value={tasks.count || 0} hint="All statuses" icon={BarChart3} tone="violet" /><StatCard label="Overdue tasks" value={overdue.count || 0} hint="Open past deadline" icon={Clock3} tone="orange" /><StatCard label="Revision requests" value={revisions.count || 0} hint="Recorded reviews" icon={Repeat2} tone="blue" /></div>
    <div className="mt-5 grid gap-5 lg:grid-cols-2"><Panel title="Project completion rate" subtitle="Completed projects divided by all recorded projects"><div className="flex items-end justify-between"><div className="text-[34px] font-semibold tracking-tight">{completeRate}%</div><div className="text-right text-[9px] text-zinc-600">{completed.count || 0} of {total} projects</div></div><div className="mt-4 metric-track h-2"><div className="metric-fill h-2" style={{width:`${completeRate}%`}} /></div><p className="mt-4 text-[10px] leading-5 text-zinc-600">This is a project-level measure only. It does not account for project scope or complexity.</p></Panel><Panel title="Quality review outcomes" subtitle="Decisions recorded in the approval history"><div className="grid grid-cols-2 gap-3"><div className="rounded-xl border border-white/[.06] bg-white/[.02] p-4"><div className="text-[10px] text-zinc-500">Approved</div><div className="mt-2 text-2xl font-semibold text-emerald-300">{approved.count || 0}</div></div><div className="rounded-xl border border-white/[.06] bg-white/[.02] p-4"><div className="text-[10px] text-zinc-500">Revision required</div><div className="mt-2 text-2xl font-semibold text-orange-300">{revisions.count || 0}</div></div></div><p className="mt-4 text-[10px] leading-5 text-zinc-600">Review outcomes should be considered alongside the type of work, the number of iterations and the available resources.</p></Panel></div>
    <div className="mt-5 panel"><EmptyState title="Department and workload analytics" description="The database records assigned work and stage history. Department-level weighted workload and average completion-time reports are queued for the next reporting increment." /></div>
  </>;
}
