"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, Play, Send } from "lucide-react";
import { submitTask, updateTaskProgress } from "@/lib/actions/tasks";

export function TaskActions({ taskId, status }: { taskId: string; status: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [showSubmit, setShowSubmit] = useState(false);
  function begin() { setError(""); startTransition(async () => { const result = await updateTaskProgress(taskId, "in_progress"); if (result.error) setError(result.error); else router.refresh(); }); }
  function submit() { setError(""); startTransition(async () => { const result = await submitTask(taskId, note); if (result.error) setError(result.error); else { setShowSubmit(false); router.refresh(); } }); }
  if (["submitted", "under_review", "approved", "completed", "cancelled"].includes(status)) return <span className="text-[9px] text-zinc-600">No action needed</span>;
  return <div className="flex flex-wrap justify-end gap-2">
    {status === "assigned" || status === "pending" || status === "revision_required" ? <button disabled={pending} className="button-secondary" onClick={begin}>{pending ? <LoaderCircle size={12} className="animate-spin" /> : <Play size={12} />} Start</button> : null}
    {status === "in_progress" && <button className="button-primary min-h-[30px] px-2.5 text-[9px]" onClick={() => setShowSubmit(true)}><Send size={12} /> Submit</button>}
    {error && <span className="w-full text-right text-[9px] text-red-300">{error}</span>}
    {showSubmit && <div className="modal-backdrop"><div className="modal-panel w-full max-w-[420px] rounded-xl border border-white/10 bg-[#111115] p-5"><div className="text-sm font-semibold">Submit for review</div><p className="mt-1 text-[10px] leading-5 text-zinc-500">Add a handoff note for the reviewer. Required files must already be attached to this task.</p><textarea className="form-field mt-4 min-h-[100px] resize-y" value={note} onChange={(e)=>setNote(e.target.value)} placeholder="What has been completed? Any details for review..." />{error && <p className="mt-2 text-[10px] text-red-300">{error}</p>}<div className="mt-4 flex justify-end gap-2"><button className="button-secondary" onClick={()=>setShowSubmit(false)}>Cancel</button><button disabled={pending} className="button-primary" onClick={submit}>{pending ? <LoaderCircle size={13} className="animate-spin" /> : <Check size={13} />} Send for review</button></div></div></div>}
  </div>;
}
