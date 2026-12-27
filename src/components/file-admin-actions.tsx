"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Trash2 } from "lucide-react";
import { deleteTaskAttachment } from "@/lib/actions/files";
export function FileAdminDelete({ attachmentId, fileName }: { attachmentId: string; fileName: string }) {
  const router = useRouter(); const [pending, start] = useTransition(); const [error, setError] = useState("");
  function remove() {
    if (!window.confirm(`Permanently delete "${fileName}" and its saved versions?`)) return;
    setError(""); start(async () => { const result = await deleteTaskAttachment(attachmentId); if (result.error) setError(result.error); else router.refresh(); });
  }
  return <div className="text-right"><button type="button" onClick={remove} disabled={pending} className="icon-button h-8 w-8 border-red-500/20 text-red-300" title="Delete file" aria-label={`Delete ${fileName}`}>{pending?<LoaderCircle size={12} className="animate-spin"/>:<Trash2 size={13}/>}</button>{error&&<div className="mt-1 max-w-[180px] text-[9px] text-red-300">{error}</div>}</div>;
}
