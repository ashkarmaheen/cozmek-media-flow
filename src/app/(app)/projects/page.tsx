import type { Metadata } from "next";
import Link from "next/link";
import { FolderKanban } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { EmptyState, PageHeading, StatusPill } from "@/components/ui";
import { ProjectCreateForm } from "@/components/project-create-form";
import { ProjectAdminActions } from "@/components/project-admin-actions";
import { formatDate, humanize } from "@/lib/utils";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const { supabase, profile } = await requireProfile();
  const [{ data: projects, error }, { data: versions }] = await Promise.all([
    supabase.from("projects").select("id,title,description,category,status,priority,start_date,due_date,created_at").order("created_at", { ascending: false }),
    supabase.from("workflow_template_versions").select("id,version_number,template:workflow_templates(name)").eq("status", "published").order("created_at", { ascending: false }),
  ]);
  const workflows = (versions || []).map((v:any)=>({id:v.id,version:v.version_number,name:v.template?.name || "Workflow"}));
  return <>
    <PageHeading eyebrow="PRODUCTION TRACKER" title="Projects" description="Manage briefs, deadlines and end-to-end production progress." action={profile.is_admin ? <ProjectCreateForm workflows={workflows} /> : undefined} />
    {error && <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/[.06] p-3 text-[10px] text-red-300">Unable to load projects: {error.message}</div>}
    <div className="panel">
      <div className="flex items-center justify-between border-b border-white/[.06] p-4"><div className="flex items-center gap-2 text-[11px] font-semibold text-zinc-300"><FolderKanban size={14} className="text-[#b99cff]" /> All projects <span className="rounded-md bg-white/[.06] px-1.5 py-0.5 text-[9px] text-zinc-500">{projects?.length || 0}</span></div><span className="text-[9px] text-zinc-600">Newest first</span></div>
      {projects?.length ? <div className="table-wrap"><table className="w-full min-w-[900px] border-collapse"><thead><tr><th className="table-head pl-5">PROJECT</th><th className="table-head">CATEGORY</th><th className="table-head">PRIORITY</th><th className="table-head">STATUS</th><th className="table-head">START</th><th className="table-head">DEADLINE</th>{profile.is_admin && <th className="table-head pr-5 text-right">ACTIONS</th>}</tr></thead><tbody>{projects.map((project:any)=><tr key={project.id} className="table-row"><td className="table-cell pl-5"><Link href={`/projects/${project.id}`} className="font-semibold text-zinc-200 hover:text-[#c2a6ff]">{project.title}</Link><div className="mt-1 max-w-[220px] truncate text-[9px] text-zinc-600">{project.description || project.id.slice(0,8).toUpperCase()}</div></td><td className="table-cell">{humanize(project.category)}</td><td className="table-cell"><span className="text-zinc-400">{humanize(project.priority)}</span></td><td className="table-cell"><StatusPill status={project.status} /></td><td className="table-cell">{formatDate(project.start_date)}</td><td className="table-cell">{formatDate(project.due_date)}</td>{profile.is_admin && <td className="table-cell pr-5 text-right"><ProjectAdminActions project={project}/></td>}</tr>)}</tbody></table></div> : <EmptyState title="Your project space is clear" description="Projects created here can launch a versioned workflow and automatically generate the connected production tasks." href={profile.is_admin ? undefined : "/tasks"} actionLabel="View my tasks" />}
    </div>
    <div className="mt-4 grid gap-3 md:grid-cols-3"><div className="rounded-xl border border-white/[.06] bg-white/[.018] p-4"><div className="text-[10px] font-semibold text-zinc-300">One project record</div><p className="mt-1.5 text-[10px] leading-5 text-zinc-600">Brief, priority, deadlines and workflow snapshot stay connected from creation to completion.</p></div><div className="rounded-xl border border-white/[.06] bg-white/[.018] p-4"><div className="text-[10px] font-semibold text-zinc-300">Automatic handoffs</div><p className="mt-1.5 text-[10px] leading-5 text-zinc-600">Tasks activate from dependency rules instead of manual follow-up between departments.</p></div><div className="rounded-xl border border-white/[.06] bg-white/[.018] p-4"><div className="text-[10px] font-semibold text-zinc-300">Traceable approvals</div><p className="mt-1.5 text-[10px] leading-5 text-zinc-600">Submissions, review decisions and previous versions remain part of the project history.</p></div></div>
  </>;
}
