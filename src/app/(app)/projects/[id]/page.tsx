import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, CircleDot, FolderKanban } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { EmptyState, PageHeading, StatusPill } from "@/components/ui";
import { formatDate, humanize } from "@/lib/utils";
import { ProjectAdminActions } from "@/components/project-admin-actions";

export const metadata: Metadata = { title: "Project details" };

// Supabase may return nested foreign-key relations as arrays when the
// generated database relationship cardinality is ambiguous. Normalize each
// level before reading its fields.
function firstRelation(value: unknown): Record<string, unknown> | null {
  const candidate = Array.isArray(value) ? value[0] : value;
  return candidate && typeof candidate === "object"
    ? (candidate as Record<string, unknown>)
    : null;
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, profile } = await requireProfile();
  const [{ data: project, error }, { data: tasks }, { data: history }] = await Promise.all([
    supabase.from("projects").select("id,title,description,category,status,priority,start_date,due_date,created_at,workflow:project_workflows(id,template_version:workflow_template_versions(version_number,template:workflow_templates(name)))").eq("id", id).maybeSingle(),
    supabase.from("tasks").select("id,title,status,priority,due_date,required_deliverables,assignees:task_assignees(profile:profiles(full_name)),step:project_workflow_steps(step_name)").eq("project_id", id).order("created_at", {ascending:true}),
    supabase.from("activity_logs").select("id,action,created_at,actor:profiles(full_name)").eq("entity_id", id).order("created_at", {ascending:false}).limit(10),
  ]);
  if (!project && !error) notFound();
  const workflow = firstRelation(project?.workflow);
  const templateVersion = firstRelation(workflow?.template_version);
  const workflowTemplate = firstRelation(templateVersion?.template);
  const workflowName =
    typeof workflowTemplate?.name === "string" ? workflowTemplate.name : "Not set";
  return <>
    <Link href="/projects" className="mb-5 inline-flex items-center gap-2 text-[10px] font-medium text-zinc-500 hover:text-white"><ArrowLeft size={13} /> Back to projects</Link>
    <PageHeading eyebrow="PROJECT DETAIL" title={project?.title || "Project"} description={project?.description || "Production brief and workflow overview."} action={profile.is_admin && project ? <ProjectAdminActions project={project as any}/> : undefined} />
    {error && <div className="mb-5 text-[10px] text-red-300">Unable to load project: {error.message}</div>}
    {project && <>
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><div className="panel p-4"><div className="text-[9px] text-zinc-600">PROJECT STATUS</div><div className="mt-2"><StatusPill status={project.status} /></div></div><div className="panel p-4"><div className="text-[9px] text-zinc-600">CATEGORY</div><div className="mt-2 text-[12px] font-semibold">{humanize(project.category)}</div></div><div className="panel p-4"><div className="text-[9px] text-zinc-600">START DATE</div><div className="mt-2 flex items-center gap-2 text-[12px] font-semibold"><CalendarDays size={13} className="text-zinc-500" />{formatDate(project.start_date)}</div></div><div className="panel p-4"><div className="text-[9px] text-zinc-600">FINAL DEADLINE</div><div className="mt-2 flex items-center gap-2 text-[12px] font-semibold"><CalendarDays size={13} className="text-zinc-500" />{formatDate(project.due_date)}</div></div></div>
      <div className="grid gap-5 xl:grid-cols-[1.4fr_.8fr]"><section className="panel"><div className="flex items-center justify-between border-b border-white/[.06] px-5 py-4"><div className="text-[12px] font-semibold">Workflow tasks</div><div className="text-[9px] text-zinc-600">{tasks?.length || 0} stages</div></div>{tasks?.length ? <div className="divide-y divide-white/[.05]">{tasks.map((task:any,index:number)=><div className="flex items-start gap-3 px-5 py-4" key={task.id}><div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[.08] bg-white/[.025] text-[9px] text-zinc-500">{String(index+1).padStart(2,"0")}</div><div className="min-w-0 flex-1"><div className="text-[11px] font-semibold text-zinc-200">{task.title}</div><div className="mt-1 text-[9px] text-zinc-600">{task.step?.step_name || "Workflow stage"} · {(task.assignees || []).map((a:any)=>a.profile?.full_name).filter(Boolean).join(", ") || "Awaiting assignment"}</div></div><div className="text-right"><StatusPill status={task.status} /><div className="mt-1 text-[9px] text-zinc-600">{formatDate(task.due_date)}</div></div></div>)}</div> : <EmptyState title="No workflow tasks" description="This project has no workflow execution stages yet." />}</section>
      <div className="space-y-5"><section className="panel p-5"><div className="flex items-center gap-2 text-[11px] font-semibold"><FolderKanban size={14} className="text-[#b99cff]" /> Project information</div><div className="mt-4 space-y-3">{[{label:"Project ID",value:project.id.slice(0,13).toUpperCase()},{label:"Priority",value:humanize(project.priority)},{label:"Workflow",value:workflowName},{label:"Created",value:formatDate(project.created_at)}].map((row)=><div key={row.label} className="flex justify-between gap-3 border-b border-white/[.05] pb-2.5 text-[10px]"><span className="text-zinc-600">{row.label}</span><span className="text-right font-medium text-zinc-300">{row.value}</span></div>)}</div></section><section className="panel p-5"><div className="flex items-center gap-2 text-[11px] font-semibold"><CircleDot size={14} className="text-[#b99cff]" /> Recent activity</div>{history?.length ? <div className="mt-4 space-y-3">{history.map((entry:any)=><div key={entry.id}><div className="text-[10px] text-zinc-300">{humanize(entry.action)}</div><div className="mt-1 text-[9px] text-zinc-600">{entry.actor?.full_name || "System"} · {formatDate(entry.created_at)}</div></div>)}</div> : <p className="mt-3 text-[10px] leading-5 text-zinc-600">Project events will be recorded here.</p>}</section></div></div>
    </>}
  </>;
}
