"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, RotateCcw } from "lucide-react";
import { approveTask, requestTaskRevision } from "@/lib/actions/approvals";

export function ReviewActions({ taskId }: { taskId: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  function run(action: "approve" | "revise") {
    setError(""); startTransition(async () => {
      const result = action === "approve" ? await approveTask(taskId, note) : await requestTaskRevision(taskId, note);
      if (result.error) setError(result.error); else router.refresh();
    });
  }
  return <div className="min-w-[205px] space-y-2"><input value={note} onChange={(e)=>setNote(e.target.value)} className="form-field min-h-[32px] py-1.5" placeholder="Optional review note / revision details" /><div className="flex gap-2"><button disabled={pending} className="button-primary min-h-[30px] flex-1 px-2 text-[9px]" onClick={()=>run("approve")}>{pending ? <LoaderCircle size={12} className="animate-spin" /> : <Check size={12} />} Approve</button><button disabled={pending || !note.trim()} className="button-secondary min-h-[30px] flex-1 px-2 text-[9px]" onClick={()=>run("revise")}><RotateCcw size={12} /> Revise</button></div>{error && <p className="text-[9px] text-red-300">{error}</p>}</div>;
}
