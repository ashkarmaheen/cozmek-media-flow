import type { Metadata } from "next";
import { ListTodo } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { EmptyState, PageHeading, StatusPill } from "@/components/ui";
import { TaskActions } from "@/components/task-actions";
import { AssignmentControl } from "@/components/assignment-control";
import { formatDate, humanize } from "@/lib/utils";
import { TaskAdminActions } from "@/components/task-admin-actions";

export const metadata: Metadata = { title: "My tasks" };

export default async function TasksPage() {
  const { supabase, profile } = await requireProfile();
  const { data: tasks, error } = await supabase.from("tasks")
    .select("id,title,description,status,priority,start_date,due_date,created_at,required_deliverables,assigned_role_id,project:projects(id,title),assignees:task_assignees(profile:profiles!task_assignees_profile_id_fkey(id,full_name))")
    .order("due_date", { ascending: true, nullsFirst: false });
  const { data: members } = profile.is_admin ? await supabase.from("profiles").select("id,full_name,role_id").eq("is_active", true).eq("is_admin", false).order("full_name") : { data: [] as any[] };
  const visible = (tasks || []).filter((task:any) => profile.is_admin || (task.assignees || []).some((entry:any) => entry.profile?.id === profile.id));
  return <>
    <PageHeading eyebrow="YOUR PRODUCTION QUEUE" title={profile.is_admin ? "Task management" : "My tasks"} description="Track work, move tasks forward and hand finished deliverables to the review queue." />
    {error && <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/[.06] p-3 text-[10px] text-red-300">Unable to load tasks: {error.message}</div>}
    <div className="panel"><div className="flex items-center gap-2 border-b border-white/[.06] px-5 py-4 text-[11px] font-semibold text-zinc-300"><ListTodo size={14} className="text-[#b99cff]" /> Task queue <span className="rounded-md bg-white/[.06] px-1.5 py-0.5 text-[9px] text-zinc-500">{visible.length}</span></div>
      {visible.length ? <div className="table-wrap"><table className="w-full min-w-[900px] border-collapse"><thead><tr><th className="table-head pl-5">TASK</th><th className="table-head">PROJECT</th><th className="table-head">ASSIGNEE</th><th className="table-head">PRIORITY</th><th className="table-head">DUE DATE</th><th className="table-head">STATUS</th><th className="table-head pr-5 text-right">{profile.is_admin ? "ADMIN ACTIONS" : "ACTION"}</th></tr></thead><tbody>{visible.map((task:any)=><tr key={task.id} className="table-row"><td className="table-cell pl-5"><div className="font-semibold text-zinc-200">{task.title}</div><div className="mt-1 max-w-[240px] truncate text-[9px] text-zinc-600">{task.description || task.id.slice(0,8).toUpperCase()}</div></td><td className="table-cell">{task.project?.title || "—"}</td><td className="table-cell">{(task.assignees || []).map((entry:any)=>entry.profile?.full_name).filter(Boolean).join(", ") || <span className="text-zinc-600">Unassigned</span>}</td><td className="table-cell">{humanize(task.priority)}</td><td className="table-cell">{formatDate(task.due_date)}</td><td className="table-cell"><StatusPill status={task.status} /></td><td className="table-cell pr-5 text-right">{profile.is_admin ? <div className="flex min-w-[250px] flex-col items-end gap-2"><AssignmentControl taskId={task.id} members={(members||[]).filter((m:any)=>!task.assigned_role_id || m.role_id===task.assigned_role_id)} currentIds={(task.assignees||[]).map((entry:any)=>entry.profile?.id).filter(Boolean)} disabled={!['pending','assigned'].includes(task.status)} /><TaskAdminActions task={{id:task.id,title:task.title,description:task.description,priority:task.priority,start_date:(task as any).start_date || null,due_date:task.due_date}} /></div> : (task.assignees||[]).some((entry:any)=>entry.profile?.id===profile.id) ? <TaskActions taskId={task.id} status={task.status} /> : <span className="text-[9px] text-zinc-700">—</span>}</td></tr>)}</tbody></table></div> : <EmptyState title="No tasks in your queue" description="When a workflow stage is activated and assigned, its tasks will appear here." />}
    </div>
  </>;
}
