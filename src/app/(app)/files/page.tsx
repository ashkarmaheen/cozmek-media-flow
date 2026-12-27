import type { Metadata } from "next";
import { FileImage, FileText, Film, Image as ImageIcon } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { EmptyState, PageHeading, StatusPill } from "@/components/ui";
import { FileUpload } from "@/components/file-upload";
import { formatDate } from "@/lib/utils";
import { FileAdminDelete } from "@/components/file-admin-actions";

export const metadata: Metadata = { title: "File library" };

export default async function FilesPage() {
  const { supabase, profile } = await requireProfile();
  const [{ data: attachments, error }, { data: tasks }] = await Promise.all([
    supabase.from("task_attachments").select("id,file_name,mime_type,size_bytes,storage_path,category,created_at,task:tasks(id,title,project:projects(title)),uploader:profiles(full_name)").order("created_at",{ascending:false}).limit(100),
    supabase.from("tasks").select("id,title,assignees:task_assignees(profile:profiles!task_assignees_profile_id_fkey(id))").order("created_at",{ascending:false}),
  ]);
  const availableTasks=(tasks || []).filter((task:any)=>profile.is_admin || (task.assignees||[]).some((a:any)=>a.profile?.id===profile.id)).map((t:any)=>({id:t.id,title:t.title}));
  const enrichedAttachments = await Promise.all((attachments || []).map(async (file:any) => {
    const { data } = await supabase.storage.from("media-assets").createSignedUrl(file.storage_path, 3600);
    return { ...file, signedUrl: data?.signedUrl || null };
  }));
  const totalBytes=(attachments||[]).reduce((sum:number,item:any)=>sum+(item.size_bytes||0),0);
  return <>
    <PageHeading eyebrow="CENTRAL ASSET LIBRARY" title="File management" description="Keep raw footage, exports, creative assets and documents attached to the task that owns the work." />
    <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3"><div className="panel p-4"><div className="text-[10px] text-zinc-500">Files recorded</div><div className="mt-2 text-2xl font-semibold">{enrichedAttachments.length}</div></div><div className="panel p-4"><div className="text-[10px] text-zinc-500">Storage represented</div><div className="mt-2 text-2xl font-semibold">{(totalBytes/(1024*1024)).toFixed(1)}<span className="ml-1 text-xs text-zinc-600">MB</span></div></div><div className="panel col-span-2 p-4 sm:col-span-1"><div className="text-[10px] text-zinc-500">Access model</div><div className="mt-2 text-[12px] font-semibold text-emerald-300">Private bucket</div></div></div>
    <div className="mb-5">{availableTasks.length ? <FileUpload tasks={availableTasks} /> : <div className="rounded-xl border border-white/[.08] p-4 text-[10px] text-zinc-500">No task assignments are available for upload.</div>}</div>
    {error && <div className="mb-5 text-[10px] text-red-300">Unable to load files: {error.message}</div>}
    <div className="panel"><div className="flex items-center gap-2 border-b border-white/[.06] px-5 py-4 text-[11px] font-semibold"><FileImage size={14} className="text-[#b99cff]" /> Recent files <span className="ml-auto text-[9px] font-normal text-zinc-600">Last 100 records</span></div>{enrichedAttachments.length ? <div className="table-wrap"><table className="w-full min-w-[850px] border-collapse"><thead><tr><th className="table-head pl-5">FILE</th><th className="table-head">TASK / PROJECT</th><th className="table-head">CATEGORY</th><th className="table-head">UPLOADED BY</th><th className="table-head">DATE</th><th className="table-head">SIZE</th>{profile.is_admin && <th className="table-head pr-5 text-right">ACTIONS</th>}</tr></thead><tbody>{enrichedAttachments.map((file:any)=>{const Icon=(file.mime_type||"").startsWith("video/")?Film:(file.mime_type||"").startsWith("image/")?ImageIcon:FileText;return <tr key={file.id} className="table-row"><td className="table-cell pl-5"><div className="flex items-center gap-2"><div className="flex h-7 w-7 items-center justify-center rounded-md bg-white/[.04] text-[#b99cff]"><Icon size={13}/></div><div><a href={file.signedUrl || "#"} target="_blank" rel="noreferrer" className="block max-w-[220px] truncate text-[10px] font-semibold text-zinc-200 hover:text-[#c6adff]">{file.file_name}</a><div className="text-[8px] text-zinc-600">{file.mime_type}</div></div></div></td><td className="table-cell"><div>{file.task?.title || "—"}</div><div className="mt-1 text-[9px] text-zinc-600">{file.task?.project?.title || ""}</div></td><td className="table-cell"><StatusPill status={file.category || "asset"}/></td><td className="table-cell">{file.uploader?.full_name || "—"}</td><td className="table-cell">{formatDate(file.created_at)}</td><td className="table-cell">{((file.size_bytes||0)/(1024*1024)).toFixed(1)} MB</td>{profile.is_admin && <td className="table-cell pr-5"><FileAdminDelete attachmentId={file.id} fileName={file.file_name}/></td>}</tr>})}</tbody></table></div> : <EmptyState title="Your asset library is empty" description="Upload a file to a task to keep its source and deliverable assets in one secure place." />}</div>
  </>;
}
