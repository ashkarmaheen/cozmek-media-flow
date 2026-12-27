"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Pencil, Save, Trash2, X } from "lucide-react";
import { deleteTask, updateTaskDetails } from "@/lib/actions/tasks";

type TaskRecord = { id: string; title: string; description: string | null; priority: string; start_date: string | null; due_date: string | null };

export function TaskAdminActions({ task }: { task: TaskRecord }) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmTitle, setConfirmTitle] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  function save(formData: FormData) {
    setError("");
    startTransition(async () => {
      const result = await updateTaskDetails(task.id, formData);
      if (result.error) setError(result.error); else { setEditOpen(false); router.refresh(); }
    });
  }
  function remove() {
    setError("");
    startTransition(async () => {
      const result = await deleteTask(task.id, confirmTitle);
      if (result.error) setError(result.error); else { setDeleteOpen(false); router.refresh(); }
    });
  }
  return <>
    <div className="flex items-center justify-end gap-1.5"><button type="button" className="icon-button h-8 w-8" title="Edit task" aria-label="Edit task" onClick={()=>{setError("");setEditOpen(true);}}><Pencil size={13}/></button><button type="button" className="icon-button h-8 w-8 border-red-500/20 text-red-300 hover:border-red-500/40" title="Delete task" aria-label="Delete task" onClick={()=>{setError("");setConfirmTitle("");setDeleteOpen(true);}}><Trash2 size={13}/></button></div>
    {editOpen && <div className="modal-backdrop"><div className="modal-panel w-full max-w-[480px] rounded-2xl border border-white/10 bg-[#111115] p-5"><div className="flex items-center justify-between"><div className="text-sm font-semibold">Edit task</div><button className="icon-button" type="button" onClick={()=>setEditOpen(false)}><X size={14}/></button></div><p className="mt-1 text-[10px] text-zinc-500">Status and workflow dependencies are controlled by the workflow engine.</p><form action={save} className="mt-4 space-y-3"><label className="block"><span className="form-label">Task title</span><input className="form-field" name="title" required minLength={2} maxLength={160} defaultValue={task.title}/></label><label className="block"><span className="form-label">Description</span><textarea className="form-field min-h-[76px] resize-y" name="description" defaultValue={task.description || ""}/></label><label className="block"><span className="form-label">Priority</span><select className="form-field" name="priority" defaultValue={task.priority}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label><div className="grid grid-cols-2 gap-3"><label className="block"><span className="form-label">Start date</span><input className="form-field" type="date" name="start_date" defaultValue={task.start_date || ""}/></label><label className="block"><span className="form-label">Due date</span><input className="form-field" type="date" name="due_date" defaultValue={task.due_date || ""}/></label></div>{error&&<p role="alert" className="text-[10px] text-red-300">{error}</p>}<div className="flex justify-end gap-2 border-t border-white/[.06] pt-3"><button type="button" className="button-secondary" onClick={()=>setEditOpen(false)}>Cancel</button><button disabled={pending} className="button-primary">{pending?<LoaderCircle size={12} className="animate-spin"/>:<Save size={12}/>} Save changes</button></div></form></div></div>}
    {deleteOpen && <div className="modal-backdrop"><div className="modal-panel w-full max-w-[420px] rounded-2xl border border-red-500/20 bg-[#111115] p-5"><div className="text-sm font-semibold text-red-200">Delete task</div><p className="mt-2 text-[10px] leading-5 text-zinc-400">This permanently removes the task, its assignments, submissions, approvals and attached files. Previous project audit history is retained.</p><label className="mt-3 block"><span className="form-label">Type the task title to confirm</span><input className="form-field" value={confirmTitle} onChange={e=>setConfirmTitle(e.target.value)} placeholder={task.title}/></label>{error&&<p role="alert" className="mt-2 text-[10px] text-red-300">{error}</p>}<div className="mt-4 flex justify-end gap-2"><button type="button" className="button-secondary" onClick={()=>setDeleteOpen(false)}>Cancel</button><button type="button" disabled={pending || confirmTitle.trim()!==task.title} className="button-secondary border-red-500/30 bg-red-500/10 text-red-200" onClick={remove}>{pending?<LoaderCircle size={12} className="animate-spin"/>:<Trash2 size={12}/>} Delete task</button></div></div></div>}
  </>;
}
