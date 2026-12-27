import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { EmptyState, PageHeading, StatusPill } from "@/components/ui";
import { ReviewActions } from "@/components/review-actions";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Approvals" };

export default async function ApprovalsPage() {
  const { supabase, profile } = await requireProfile();
  if (!profile.is_admin) redirect("/dashboard");
  const { data: approvals, error } = await supabase.from("approvals")
    .select("id,status,created_at,task:tasks(id,title,description,project:projects(title),submissions:task_submissions(id,note,created_at),attachments:task_attachments(id,file_name,storage_path,mime_type,size_bytes,created_at))")
    .eq("status", "pending").order("created_at", { ascending: true });
  const enriched = await Promise.all((approvals || []).map(async (approval:any) => {
    const attachments = await Promise.all((approval.task?.attachments || []).map(async (file:any) => {
      const { data } = await supabase.storage.from("media-assets").createSignedUrl(file.storage_path, 3600);
      return { ...file, signedUrl: data?.signedUrl || null };
    }));
    return { ...approval, task: approval.task ? { ...approval.task, attachments } : null };
  }));
  return <>
    <PageHeading eyebrow="QUALITY CONTROL" title="Approval centre" description="Review submitted creative work, approve a stage or return it with clear revision instructions." />
    {error && <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/[.06] p-3 text-[10px] text-red-300">Unable to load approvals: {error.message}</div>}
    <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3"><div className="panel p-4"><div className="text-[10px] text-zinc-500">Awaiting review</div><div className="mt-2 text-2xl font-semibold tabular-nums">{enriched.length}</div></div><div className="panel p-4"><div className="text-[10px] text-zinc-500">Review policy</div><div className="mt-2 text-[12px] font-semibold text-zinc-200">Approval gated</div><div className="mt-1 text-[9px] text-zinc-600">Marketing unlocks after both creative branches are approved.</div></div><div className="panel col-span-2 p-4 sm:col-span-1"><div className="text-[10px] text-zinc-500">Decision history</div><div className="mt-2 text-[12px] font-semibold text-zinc-200">Audited</div><div className="mt-1 text-[9px] text-zinc-600">Every decision is recorded.</div></div></div>
    <div className="space-y-3">{enriched.length ? enriched.map((approval:any)=><section key={approval.id} className="panel p-4 sm:p-5"><div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><StatusPill status={approval.status} /><span className="text-[9px] text-zinc-600">Submitted {formatDate(approval.created_at)}</span></div><h2 className="mt-3 text-[14px] font-semibold text-zinc-100">{approval.task?.title || "Task submission"}</h2><div className="mt-1 text-[10px] text-zinc-500">{approval.task?.project?.title || "Project"}</div>{approval.task?.description && <p className="mt-2 max-w-2xl text-[10px] leading-5 text-zinc-500">{approval.task.description}</p>}
          <div className="mt-4 grid gap-2 sm:grid-cols-2">{(approval.task?.submissions || []).slice(0,2).map((submission:any)=><div key={submission.id} className="rounded-lg border border-white/[.07] bg-white/[.02] p-3"><div className="text-[10px] font-semibold text-zinc-300">Submission note</div><div className="mt-1 text-[9px] leading-4 text-zinc-600">{submission.note || "No handoff note"}</div></div>)}{(approval.task?.attachments || []).slice(0,4).map((file:any)=><a key={file.id} href={file.signedUrl || "#"} target="_blank" rel="noreferrer" className="rounded-lg border border-white/[.07] bg-white/[.02] p-3"><div className="text-[10px] font-semibold text-zinc-300">{file.file_name}</div><div className="mt-1 text-[9px] text-zinc-600">{file.mime_type} · {((file.size_bytes||0)/(1024*1024)).toFixed(1)} MB</div><div className="mt-1 text-[9px] text-[#b99cff]">{file.signedUrl ? "Open secure preview ↗" : "Preview unavailable"}</div></a>)}</div>
        </div><div className="w-full lg:max-w-[245px]"><div className="mb-2 flex items-center gap-2 text-[10px] font-semibold text-zinc-300"><ShieldCheck size={13} className="text-[#b99cff]" /> Review decision</div><ReviewActions taskId={approval.task?.id} /></div></div></section>) : <div className="panel"><EmptyState title="All caught up" description="Submitted tasks will appear here when the team hands work over for review." /></div>}</div>
  </>;
}
