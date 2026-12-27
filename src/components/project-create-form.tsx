"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Plus, X } from "lucide-react";
import { createProject } from "@/lib/actions/projects";

export function ProjectCreateForm({ workflows }: { workflows: { id: string; name: string; version: number }[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  function submit(formData: FormData) {
    setError(""); setSuccess(false);
    startTransition(async () => {
      const result = await createProject(formData);
      if (result?.error) { setError(result.error); return; }
      setSuccess(true); setOpen(false); router.refresh();
    });
  }
  return <>
    <button onClick={() => setOpen(true)} className="button-primary"><Plus size={14} /> New project</button>
    {success && <div className="sr-only" aria-live="polite">Project created.</div>}
    {open && <div className="modal-backdrop"><div className="modal-panel w-full max-w-[520px] rounded-2xl border border-white/10 bg-[#111115] shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/[.07] px-5 py-4"><div><h2 className="text-sm font-semibold">Create a project</h2><p className="mt-1 text-[10px] text-zinc-500">A workflow instance will be generated from the selected template version.</p></div><button className="icon-button" onClick={() => setOpen(false)} aria-label="Close"><X size={15} /></button></div>
      <form action={submit} className="space-y-4 p-5">
        <label className="block"><span className="form-label">Project title *</span><input className="form-field" name="title" required minLength={3} maxLength={140} placeholder="e.g. December brand film" /></label>
        <label className="block"><span className="form-label">Description</span><textarea className="form-field min-h-[76px] resize-y" name="description" placeholder="Brief, objective and key context..." /></label>
        <div className="grid gap-3 sm:grid-cols-2"><label className="block"><span className="form-label">Category *</span><select className="form-field" name="category" required defaultValue="video_production"><option value="video_production">Video production</option><option value="graphic_design">Graphic design</option><option value="digital_marketing">Digital marketing</option><option value="content_creation">Content creation</option><option value="event_coverage">Event coverage</option><option value="social_media_campaign">Social media campaign</option><option value="internal_company_projects">Internal company project</option><option value="custom_projects">Custom project</option></select></label><label className="block"><span className="form-label">Priority *</span><select className="form-field" name="priority" defaultValue="medium"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label></div>
        <div className="grid gap-3 sm:grid-cols-2"><label className="block"><span className="form-label">Start date *</span><input type="date" name="start_date" required className="form-field" defaultValue={new Date().toISOString().slice(0,10)} /></label><label className="block"><span className="form-label">Final deadline *</span><input type="date" name="due_date" required className="form-field" /></label></div>
        <label className="block"><span className="form-label">Workflow template *</span><select className="form-field" name="workflow_version_id" required defaultValue=""><option value="" disabled>Select a published workflow</option>{workflows.map((workflow)=><option key={workflow.id} value={workflow.id}>{workflow.name} · v{workflow.version}</option>)}</select></label>
        {error && <div role="alert" className="rounded-lg border border-red-500/20 bg-red-500/[.07] px-3 py-2 text-[10px] text-red-300">{error}</div>}
        <div className="flex justify-end gap-2 border-t border-white/[.06] pt-4"><button type="button" className="button-secondary" onClick={() => setOpen(false)}>Cancel</button><button disabled={pending || !workflows.length} className="button-primary">{pending ? <LoaderCircle size={14} className="animate-spin" /> : <Plus size={14} />} Create project</button></div>
        {!workflows.length && <p className="text-[10px] text-amber-300">No published workflow versions are available. Publish a workflow template before creating projects.</p>}
      </form>
    </div></div>}
  </>;
}
