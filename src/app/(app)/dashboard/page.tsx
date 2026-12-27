import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarClock, CheckCircle2, CircleAlert, Clapperboard, FolderKanban, Layers3, ListTodo, Plus, ShieldCheck, Users2, WandSparkles } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { EmptyState, PageHeading, Panel, StatCard, StatusPill } from "@/components/ui";
import { formatDate, humanize, initials } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };

export default async function DashboardPage() {
  const { supabase, profile } = await requireProfile();
  const today = new Date().toISOString().slice(0, 10);
  const [projects, activeProjects, completedProjects, pendingTasks, approvals, overdue, team, recentProjects, recentActivity, upcomingTasks] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("status", "completed"),
    supabase.from("tasks").select("id", { count: "exact", head: true }).in("status", ["pending", "assigned", "in_progress", "blocked"]),
    profile.is_admin ? supabase.from("approvals").select("id", { count: "exact", head: true }).eq("status", "pending") : supabase.from("tasks").select("id", { count: "exact", head: true }).eq("status", "submitted"),
    supabase.from("tasks").select("id", { count: "exact", head: true }).lt("due_date", today).not("status", "in", "(approved,completed,cancelled)"),
    profile.is_admin ? supabase.from("profiles").select("id", { count: "exact", head: true }).eq("is_active", true) : supabase.from("task_assignees").select("id", { count: "exact", head: true }).eq("profile_id", profile.id),
    supabase.from("projects").select("id,title,category,status,priority,due_date,created_at").order("created_at", { ascending: false }).limit(5),
    supabase.from("activity_logs").select("id,action,entity_type,created_at,actor:profiles(full_name)").order("created_at", { ascending: false }).limit(5),
    supabase.from("tasks").select("id,title,status,priority,due_date,project:projects(title),assignees:task_assignees(profile:profiles!task_assignees_profile_id_fkey(full_name))").not("due_date", "is", null).gte("due_date", today).order("due_date", { ascending: true }).limit(5),
  ]);
  const errors = [projects, activeProjects, completedProjects, pendingTasks, approvals, overdue, team, recentProjects, recentActivity, upcomingTasks].filter((result) => result.error);
  const metric = (result: { count: number | null }) => result.count ?? 0;
  const completion = metric(projects) > 0 ? Math.round((metric(completedProjects) / metric(projects)) * 100) : 0;

  return <>
    <PageHeading eyebrow="COMMAND CENTRE" title={`Good morning, ${profile.full_name.split(" ")[0]}.`} description="Here’s the latest pulse across your creative production workspace." action={profile.is_admin ? <Link className="button-primary" href="/projects"><Plus size={14} /> New project</Link> : undefined} />
    {errors.length > 0 && <div className="mb-5 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3 text-[11px] leading-5 text-amber-200">Some workspace data could not be loaded. Check that the Supabase migrations are applied and the signed-in account has the correct permissions. <span className="text-amber-200/60">{errors[0].error?.message}</span></div>}
    <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
      <StatCard label="Total projects" value={metric(projects)} hint="All time" icon={FolderKanban} tone="violet" />
      <StatCard label="Active projects" value={metric(activeProjects)} hint="In production" icon={Clapperboard} tone="blue" />
      <StatCard label="Pending tasks" value={metric(pendingTasks)} hint="Across workspace" icon={ListTodo} tone="orange" />
      <StatCard label={profile.is_admin ? "Pending approvals" : "My submissions"} value={metric(approvals)} hint={profile.is_admin ? "Needs review" : "Awaiting review"} icon={ShieldCheck} tone="green" />
    </div>
    <div className="grid gap-5 xl:grid-cols-[1.55fr_.9fr]">
      <div className="space-y-5">
        <Panel title="Production overview" subtitle="Live project status from your workspace database" action={<Link href="/projects" className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#b99cff]">All projects <ArrowUpRight size={12} /></Link>}>
          <div className="grid gap-5 sm:grid-cols-[1fr_1.1fr]">
            <div className="flex items-center gap-4"><div className="relative flex h-[116px] w-[116px] shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(#8650e8 ${completion}%, rgba(255,255,255,.07) 0)` }}><div className="flex h-[88px] w-[88px] flex-col items-center justify-center rounded-full bg-[#111114]"><span className="text-[24px] font-semibold tracking-tight">{completion}%</span><span className="mt-0.5 text-[8px] tracking-wider text-zinc-600">COMPLETE</span></div></div><div><div className="text-[11px] font-semibold text-zinc-200">Overall completion</div><p className="mt-1 max-w-[150px] text-[10px] leading-4 text-zinc-600">Based on completed projects against all recorded projects.</p><div className="mt-3 flex items-center gap-2 text-[9px] text-zinc-500"><span className="h-1.5 w-1.5 rounded-full bg-[#a57bff]" /> {metric(completedProjects)} completed</div></div></div>
            <div className="space-y-4 border-t border-white/[.06] pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
              {[{label:"Active projects",value:metric(activeProjects),total:Math.max(metric(projects),1),color:"bg-[#8d5cf6]"},{label:"Completed projects",value:metric(completedProjects),total:Math.max(metric(projects),1),color:"bg-emerald-400"},{label:"Overdue tasks",value:metric(overdue),total:Math.max(metric(pendingTasks)+metric(overdue),1),color:"bg-orange-400"}].map((item)=><div key={item.label}><div className="mb-2 flex items-center justify-between text-[10px]"><span className="text-zinc-500">{item.label}</span><span className="font-semibold tabular-nums text-zinc-300">{item.value}</span></div><div className="metric-track"><div className="metric-fill" style={{width:`${Math.min(100,(item.value/item.total)*100)}%`}} /></div></div>)}
            </div>
          </div>
        </Panel>
        <Panel title="Recent projects" subtitle="Latest activity across production" action={<Link href="/projects" className="text-[10px] font-semibold text-[#b99cff]">View all</Link>}>
          {recentProjects.data?.length ? <div className="table-wrap -mx-5 -mb-5"><table className="w-full min-w-[550px] border-collapse"><thead><tr><th className="table-head pl-5">PROJECT</th><th className="table-head">CATEGORY</th><th className="table-head">STATUS</th><th className="table-head">DEADLINE</th></tr></thead><tbody>{recentProjects.data.map((project:any)=><tr className="table-row" key={project.id}><td className="table-cell pl-5"><Link href={`/projects/${project.id}`} className="font-semibold text-zinc-200 hover:text-[#c8adff]">{project.title}</Link><div className="mt-1 text-[9px] text-zinc-600">{project.id.slice(0,8).toUpperCase()}</div></td><td className="table-cell">{humanize(project.category)}</td><td className="table-cell"><StatusPill status={project.status} /></td><td className="table-cell">{formatDate(project.due_date)}</td></tr>)}</tbody></table></div> : <EmptyState title="No projects yet" description="Create the first project and select a versioned workflow to start the production pipeline." href="/projects" actionLabel="Create a project" />}
        </Panel>
        <Panel title="Upcoming deadlines" subtitle="Tasks due next in the production queue" action={<Link href="/calendar" className="text-[10px] font-semibold text-[#b99cff]">Open calendar</Link>}>
          {upcomingTasks.data?.length ? <div className="space-y-3">{upcomingTasks.data.map((task:any)=><div className="flex items-center gap-3" key={task.id}><div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[.07] bg-white/[.025] text-[#b99cff]"><CalendarClock size={15} /></div><div className="min-w-0 flex-1"><div className="truncate text-[11px] font-semibold text-zinc-200">{task.title}</div><div className="mt-1 truncate text-[9px] text-zinc-600">{task.project?.title || "Unlinked project"}</div></div><div className="text-right"><div className="text-[10px] font-semibold text-zinc-300">{formatDate(task.due_date)}</div><div className="mt-1"><StatusPill status={task.status} /></div></div></div>)}</div> : <EmptyState title="Nothing due soon" description="Upcoming task deadlines will appear here when work is assigned." />}
        </Panel>
      </div>
      <div className="space-y-5">
        <Panel title="Workspace pulse" subtitle="Current team and review load">
          <div className="grid grid-cols-2 gap-3"><div className="rounded-xl border border-white/[.06] bg-white/[.02] p-3"><div className="flex items-center gap-2 text-[10px] text-zinc-500"><Users2 size={13} /> Team members</div><div className="mt-2 text-[24px] font-semibold tabular-nums">{metric(team)}</div><div className="mt-1 text-[9px] text-zinc-600">Active accounts</div></div><div className="rounded-xl border border-white/[.06] bg-white/[.02] p-3"><div className="flex items-center gap-2 text-[10px] text-zinc-500"><CircleAlert size={13} /> Overdue work</div><div className="mt-2 text-[24px] font-semibold tabular-nums">{metric(overdue)}</div><div className="mt-1 text-[9px] text-zinc-600">Needs attention</div></div></div>
          {profile.is_admin && <div className="mt-4 rounded-xl border border-[#7642d2]/15 bg-[#4b00c1]/[.07] p-3.5"><div className="flex items-center gap-2 text-[10px] font-semibold text-[#d0bcff]"><WandSparkles size={13} /> Parallel workflow</div><p className="mt-1.5 text-[10px] leading-5 text-zinc-500">Editing and graphic design can progress independently after a shoot. Marketing unlocks only after both deliverables are approved.</p><Link href="/workflow" className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-[#c2a6ff]">Review workflow <ArrowRight size={12} /></Link></div>}
        </Panel>
        <Panel title="Recent activity" subtitle="Latest recorded workspace events">
          {recentActivity.data?.length ? <div className="space-y-4">{recentActivity.data.map((item:any)=><div className="flex gap-3" key={item.id}><div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[.07] bg-white/[.025] text-[9px] text-[#b99cff]">{initials(item.actor?.full_name || "System")}</div><div className="min-w-0 flex-1"><p className="text-[10px] leading-4 text-zinc-300">{humanize(item.action)} <span className="text-zinc-600">· {humanize(item.entity_type)}</span></p><p className="mt-1 text-[9px] text-zinc-600">{item.actor?.full_name || "System"} · {formatDate(item.created_at)}</p></div></div>)}</div> : <EmptyState title="No activity recorded" description="Project and task events will show here as the team works." />}
        </Panel>
        {profile.is_admin && <div className="flex items-center justify-between rounded-xl border border-white/[.06] bg-white/[.02] px-4 py-3"><div><div className="text-[10px] font-semibold text-zinc-300">Need a production snapshot?</div><div className="mt-1 text-[9px] text-zinc-600">Explore project and task analytics.</div></div><Link href="/reports" className="icon-button" aria-label="Open reports"><ArrowUpRight size={15} /></Link></div>}
      </div>
    </div>
  </>;
}
