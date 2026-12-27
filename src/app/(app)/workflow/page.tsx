import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowDown, ArrowDownLeft, ArrowDownRight, GitBranch, Workflow } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { EmptyState, PageHeading, StatusPill } from "@/components/ui";
import { humanize } from "@/lib/utils";
import { WorkflowTemplateActions } from "@/components/workflow-template-actions";

export const metadata: Metadata = { title: "Workflow definitions" };

export default async function WorkflowPage() {
  const { supabase, profile } = await requireProfile();
  if (!profile.is_admin) redirect("/dashboard");
  const [{ data: templates, error }, { data: steps }] = await Promise.all([
    supabase.from("workflow_templates").select("id,name,description,is_active,versions:workflow_template_versions(id,version_number,status,created_at)").order("created_at", {ascending:false}),
    supabase.from("workflow_steps").select("id,step_key,step_name,stage_type,sequence_order,is_optional,depends_on,version:workflow_template_versions(template:workflow_templates(name))").order("sequence_order", {ascending:true}),
  ]);
  const defaultSteps = (steps || []).filter((step:any)=>step.version?.template?.name?.toLowerCase().includes("video production"));
  return <>
    <PageHeading eyebrow="WORKFLOW CONFIGURATION" title="Workflow definitions" description="Versioned workflow definitions control when stages activate and what must finish before the next handoff." />
    {error && <div className="mb-5 text-[10px] text-red-300">Unable to load workflow templates: {error.message}</div>}
    <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-[#7541d5]/20 bg-[#4b00c1]/[.07] p-4"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#4b00c1]/20 text-[#c3a8ff]"><GitBranch size={17} /></div><div className="min-w-[200px] flex-1"><div className="text-[11px] font-semibold text-zinc-200">Workflow execution is database-driven</div><p className="mt-1 text-[10px] text-zinc-500">Project instances keep an immutable snapshot, so publishing a new template version will not rewrite active work.</p></div><div className="text-[9px] text-[#c5aaff]">ADMIN ONLY</div></div>
    <div className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
      <section className="panel"><div className="border-b border-white/[.06] px-5 py-4"><div className="text-[12px] font-semibold">Workflow templates</div><div className="mt-1 text-[10px] text-zinc-600">Published versions available for new projects</div></div>{templates?.length ? <div className="divide-y divide-white/[.05]">{templates.map((template:any)=><div key={template.id} className="p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0 flex-1"><div className="text-[11px] font-semibold text-zinc-200">{template.name}</div><p className="mt-1 text-[9px] leading-4 text-zinc-600">{template.description || "No description supplied."}</p></div><div className="flex flex-col items-end gap-2"><StatusPill status={template.is_active ? "active" : "inactive"} /><WorkflowTemplateActions template={template}/></div></div><div className="mt-3 flex flex-wrap gap-2">{(template.versions || []).map((version:any)=><span key={version.id} className="rounded-md border border-white/[.07] bg-white/[.025] px-2 py-1 text-[9px] text-zinc-500">v{version.version_number} · {humanize(version.status)}</span>)}</div></div>)}</div> : <EmptyState title="No workflow templates" description="Apply the migration and seed script to add the initial video production workflow." />}</section>
      <section className="panel"><div className="border-b border-white/[.06] px-5 py-4"><div className="text-[12px] font-semibold">Video production pipeline</div><div className="mt-1 text-[10px] text-zinc-600">Default Cozmek creative production flow</div></div><div className="p-5">
        <div className="mx-auto max-w-[420px]">
          <div className="workflow-node workflow-node-active flex items-center justify-between"><div><div className="text-[10px] font-semibold text-zinc-100">Project creation</div><div className="mt-1 text-[9px] text-zinc-600">Admin creates project and assigns shoot</div></div><span className="rounded-md bg-[#4b00c1]/20 px-2 py-1 text-[8px] text-[#c4aaff]">START</span></div>
          <div className="ml-1 workflow-connector" />
          <div className="workflow-node flex items-center justify-between"><div><div className="text-[10px] font-semibold text-zinc-200">Videography</div><div className="mt-1 text-[9px] text-zinc-600">Shoot complete · raw footage submitted</div></div><span className="text-[8px] text-zinc-600">01</span></div>
          <div className="ml-1 workflow-connector" />
          <div className="mb-2 flex items-center gap-2 text-[9px] font-bold tracking-[.15em] text-[#b99cff]"><GitBranch size={12} /> PARALLEL BRANCHES · AND GATE</div>
          <div className="grid grid-cols-2 gap-3"><div className="workflow-node"><div className="text-[10px] font-semibold text-zinc-200">Video editing</div><div className="mt-1 text-[9px] text-zinc-600">Video editor</div><div className="mt-2"><StatusPill status="independent" /></div></div><div className="workflow-node"><div className="text-[10px] font-semibold text-zinc-200">Graphic design</div><div className="mt-1 text-[9px] text-zinc-600">Graphic designer</div><div className="mt-2"><StatusPill status="independent" /></div></div></div>
          <div className="grid grid-cols-2"><div className="flex justify-center"><div className="workflow-connector rotate-[-28deg]" /></div><div className="flex justify-center"><div className="workflow-connector rotate-[28deg]" /></div></div>
          <div className="workflow-node workflow-node-active text-center"><div className="text-[10px] font-semibold text-zinc-100">Admin review · both branches approved</div><div className="mt-1 text-[9px] text-zinc-500">AND condition · approve or request revisions</div></div>
          <div className="ml-1 workflow-connector" />
          <div className="workflow-node flex items-center justify-between"><div><div className="text-[10px] font-semibold text-zinc-200">Digital marketing</div><div className="mt-1 text-[9px] text-zinc-600">Prepare · schedule · publish</div></div><span className="text-[8px] text-zinc-600">NEXT</span></div>
          <div className="ml-1 workflow-connector" />
          <div className="workflow-node border-emerald-500/20 text-center"><div className="text-[10px] font-semibold text-emerald-300">Project completed</div><div className="mt-1 text-[9px] text-zinc-600">All required stages satisfied</div></div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-white/[.06] pt-4 text-[9px] text-zinc-600"><div className="flex items-center gap-2"><ArrowDownLeft size={13} className="text-[#b99cff]" /> Independent task execution</div><div className="flex items-center gap-2"><ArrowDownRight size={13} className="text-[#b99cff]" /> Wait for every branch</div></div>
      </div></section>
    </div>
    <div className="mt-5 panel p-5"><div className="flex items-center gap-2 text-[11px] font-semibold"><Workflow size={14} className="text-[#b99cff]" /> Stage definitions loaded from database</div>{defaultSteps.length ? <div className="mt-4 table-wrap"><table className="w-full min-w-[600px] border-collapse"><thead><tr><th className="table-head">STAGE</th><th className="table-head">TYPE</th><th className="table-head">ORDER</th><th className="table-head">OPTIONAL</th><th className="table-head">DEPENDENCIES</th></tr></thead><tbody>{defaultSteps.map((step:any)=><tr key={step.id}><td className="table-cell">{step.step_name}</td><td className="table-cell">{humanize(step.stage_type)}</td><td className="table-cell">{step.sequence_order}</td><td className="table-cell">{step.is_optional ? "Yes" : "No"}</td><td className="table-cell">{(step.depends_on || []).join(", ") || "Start"}</td></tr>)}</tbody></table></div> : <p className="mt-2 text-[10px] text-zinc-600">No step definitions found yet. Use the included seed script to initialise the default pipeline.</p>}</div>
  </>;
}
