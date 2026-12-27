"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Pencil, Save, Trash2, X } from "lucide-react";
import { deleteProject, updateProject } from "@/lib/actions/projects";

type ProjectRecord = {
  id: string; title: string; description: string | null; category: string; priority: string;
  start_date: string | null; due_date: string | null;
};

export function ProjectAdminActions({ project }: { project: ProjectRecord }) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [error, setError] = useState("");
  const [confirmTitle, setConfirmTitle] = useState("");
  const [pending, startTransition] = useTransition();

  function save(formData: FormData) {
    setError("");
    startTransition(async () => {
      const result = await updateProject(project.id, formData);
      if (result.error) setError(result.error);
      else { setEditOpen(false); router.refresh(); }
    });
  }

  function remove() {
    setError("");
    startTransition(async () => {
      const result = await deleteProject(project.id, confirmTitle);
      if (result.error) setError(result.error);
      else router.push("/projects");
    });
  }

  return <>
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className="button-secondary" onClick={() => { setError(""); setEditOpen(true); }}><Pencil size={12}/> Edit</button>
      <button type="button" className="button-secondary border-red-500/20 text-red-300 hover:border-red-500/40 hover:text-red-200" onClick={() => { setError(""); setConfirmTitle(""); setDeleteOpen(true); }}><Trash2 size={12}/> Delete</button>
    </div>

    {editOpen && <div className="modal-backdrop"><div className="modal-panel w-full max-w-[560px] rounded-2xl border border-white/10 bg-[#111115] shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/[.07] px-5 py-4"><div><h2 className="text-sm font-semibold">Edit project</h2><p className="mt-1 text-[10px] text-zinc-500">Project workflow history and generated tasks will remain unchanged.</p></div><button type="button" className="icon-button" onClick={() => setEditOpen(false)} aria-label="Close"><X size={14}/></button></div>
      <form action={save} className="space-y-3 p-5">
        <label className="block"><span className="form-label">Project title *</span><input className="form-field" name="title" required minLength={3} maxLength={140} defaultValue={project.title}/></label>
        <label className="block"><span className="form-label">Description</span><textarea className="form-field min-h-[80px] resize-y" name="description" maxLength={4000} defaultValue={project.description || ""}/></label>
        <div className="grid gap-3 sm:grid-cols-2"><label className="block"><span className="form-label">Category</span><select className="form-field" name="category" defaultValue={project.category}><option value="video_production">Video production</option><option value="graphic_design">Graphic design</option><option value="digital_marketing">Digital marketing</option><option value="content_creation">Content creation</option><option value="event_coverage">Event coverage</option><option value="social_media_campaign">Social media campaign</option><option value="internal_company_projects">Internal company project</option><option value="custom_projects">Custom project</option></select></label><label className="block"><span className="form-label">Priority</span><select className="form-field" name="priority" defaultValue={project.priority}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label></div>
        <div className="grid gap-3 sm:grid-cols-2"><label className="block"><span className="form-label">Start date</span><input className="form-field" type="date" name="start_date" required defaultValue={project.start_date || ""}/></label><label className="block"><span className="form-label">Final deadline</span><input className="form-field" type="date" name="due_date" required defaultValue={project.due_date || ""}/></label></div>
        {error && <p role="alert" className="text-[10px] text-red-300">{error}</p>}
        <div className="flex justify-end gap-2 border-t border-white/[.06] pt-3"><button type="button" className="button-secondary" onClick={() => setEditOpen(false)}>Cancel</button><button disabled={pending} className="button-primary">{pending?<LoaderCircle size={13} className="animate-spin"/>:<Save size={13}/>} Save changes</button></div>
      </form>
    </div></div>}

    {deleteOpen && <div className="modal-backdrop"><div className="modal-panel w-full max-w-[440px] rounded-2xl border border-red-500/20 bg-[#111115] p-5 shadow-2xl"><div className="flex items-center gap-2 text-sm font-semibold text-red-200"><Trash2 size={16}/> Delete project</div><p className="mt-2 text-[11px] leading-5 text-zinc-400">This permanently deletes <strong className="text-zinc-200">{project.title}</strong>, its workflow instance, tasks and calendar events. Historical audit entries are retained. This cannot be undone.</p><label className="mt-4 block"><span className="form-label">Type the project title to confirm</span><input className="form-field" value={confirmTitle} onChange={(event)=>setConfirmTitle(event.target.value)} placeholder={project.title}/></label>{error&&<p role="alert" className="mt-2 text-[10px] text-red-300">{error}</p>}<div className="mt-4 flex justify-end gap-2"><button type="button" className="button-secondary" onClick={()=>setDeleteOpen(false)}>Cancel</button><button type="button" disabled={pending || confirmTitle.trim() !== project.title} className="button-secondary border-red-500/30 bg-red-500/10 text-red-200 hover:bg-red-500/20" onClick={remove}>{pending?<LoaderCircle size={12} className="animate-spin"/>:<Trash2 size={12}/>} Delete project</button></div></div></div>}
  </>;
}
