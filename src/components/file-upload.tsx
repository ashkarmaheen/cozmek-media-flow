"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp, LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function FileUpload({ tasks }: { tasks: { id:string; title:string }[] }) {
  const router = useRouter();
  const [taskId, setTaskId] = useState(tasks[0]?.id || "");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload() {
    if (!file || !taskId) { setError("Choose a task and a file first."); return; }
    if (file.size > 100 * 1024 * 1024) { setError("This initial uploader supports files up to 100 MB. Use a resumable upload flow for larger media files."); return; }
    setBusy(true); setError(""); setStatus("Uploading securely...");
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Your session has expired. Sign in again.");
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${user.id}/tasks/${taskId}/${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from("media-assets").upload(path, file, { upsert: false, contentType: file.type || "application/octet-stream" });
      if (uploadError) throw uploadError;
      const { error: recordError } = await supabase.from("task_attachments").insert({ task_id: taskId, uploaded_by: user.id, storage_path: path, file_name: file.name, mime_type: file.type || "application/octet-stream", size_bytes: file.size, category: "deliverable" });
      if (recordError) {
        await supabase.storage.from("media-assets").remove([path]);
        throw recordError;
      }
      setStatus("Upload complete. File attached to the selected task."); setFile(null); router.refresh();
    } catch (err) { setStatus(""); setError(err instanceof Error ? err.message : "Upload failed."); }
    finally { setBusy(false); }
  }
  return <div className="rounded-xl border border-dashed border-white/[.13] bg-white/[.015] p-4">
    <div className="flex items-center gap-2 text-[11px] font-semibold text-zinc-200"><FileUp size={14} className="text-[#b99cff]" /> Upload a task file</div>
    <p className="mt-1 text-[9px] leading-4 text-zinc-600">Private storage · up to 100 MB per file in this uploader</p>
    <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1.25fr_auto]"><select className="form-field" value={taskId} onChange={(e)=>setTaskId(e.target.value)}><option value="">Select task</option>{tasks.map((task)=><option key={task.id} value={task.id}>{task.title}</option>)}</select><input type="file" onChange={(e)=>setFile(e.target.files?.[0] || null)} className="form-field file:mr-2 file:rounded file:border-0 file:bg-white/10 file:px-2 file:py-1 file:text-[9px] file:text-zinc-300" /><button disabled={busy || !file || !taskId} onClick={upload} className="button-primary">{busy ? <LoaderCircle size={13} className="animate-spin" /> : <FileUp size={13} />} Upload</button></div>
    {status && <div aria-live="polite" className="mt-3 text-[10px] text-emerald-300">{status}</div>}{error && <div role="alert" className="mt-3 text-[10px] text-red-300">{error}</div>}
  </div>;
}
