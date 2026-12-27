import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Users2 } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { EmptyState, PageHeading, StatusPill } from "@/components/ui";
import { initials, humanize } from "@/lib/utils";
import { DirectoryItemForm, InviteMemberForm, TeamMemberEditor } from "@/components/team-management";
import { DirectoryItemActions } from "@/components/directory-item-actions";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  const { supabase, profile } = await requireProfile();
  if (!profile.is_admin) redirect("/dashboard");
  const [{ data: members, error }, { data: departments }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("id,full_name,email,is_active,is_admin,role_id,department_id,role:roles(name),department:departments(name)").order("full_name"),
    supabase.from("departments").select("id,name,is_active").order("name"),
    supabase.from("roles").select("id,name,is_active").order("name"),
  ]);
  return <>
    <PageHeading eyebrow="PEOPLE & PERMISSIONS" title="Team management" description="Invite employees, manage their role and department, and maintain the dynamic team directory." action={<InviteMemberForm roles={(roles||[]).filter((r:any)=>r.is_active).map((r:any)=>({id:r.id,name:r.name}))} departments={(departments||[]).filter((d:any)=>d.is_active).map((d:any)=>({id:d.id,name:d.name}))} />} />
    {error && <div className="mb-5 text-[10px] text-red-300">Unable to load team members: {error.message}</div>}
    <div className="mb-5 grid gap-3 sm:grid-cols-3"><div className="panel p-4"><div className="text-[10px] text-zinc-500">Active members</div><div className="mt-2 text-2xl font-semibold">{members?.filter((m:any)=>m.is_active).length || 0}</div></div><div className="panel p-4"><div className="text-[10px] text-zinc-500">Departments</div><div className="mt-2 text-2xl font-semibold">{departments?.length || 0}</div></div><div className="panel p-4"><div className="text-[10px] text-zinc-500">Roles</div><div className="mt-2 text-2xl font-semibold">{roles?.length || 0}</div></div></div>
    <div className="panel"><div className="flex items-center gap-2 border-b border-white/[.06] px-5 py-4 text-[11px] font-semibold"><Users2 size={14} className="text-[#b99cff]" /> Team directory</div>{members?.length ? <div className="table-wrap"><table className="w-full min-w-[700px] border-collapse"><thead><tr><th className="table-head pl-5">MEMBER</th><th className="table-head">DEPARTMENT</th><th className="table-head">ROLE</th><th className="table-head">ACCESS</th><th className="table-head">STATUS</th><th className="table-head pr-5">ACCESS SETTINGS</th></tr></thead><tbody>{members.map((member:any)=><tr className="table-row" key={member.id}><td className="table-cell pl-5"><div className="flex items-center gap-3"><div className="avatar h-8 w-8 text-[9px]">{initials(member.full_name)}</div><div><div className="text-[10px] font-semibold text-zinc-200">{member.full_name}</div><div className="mt-1 text-[9px] text-zinc-600">{member.email}</div></div></div></td><td className="table-cell">{member.department?.name || "—"}</td><td className="table-cell">{member.role?.name || "—"}</td><td className="table-cell">{member.is_admin ? "Administrator" : "Employee"}</td><td className="table-cell"><StatusPill status={member.is_active ? "active" : "inactive"} /></td><td className="table-cell pr-5">{member.is_admin ? <span className="text-[9px] text-zinc-600">Admin account</span> : <TeamMemberEditor member={member} roles={(roles||[]).filter((r:any)=>r.is_active).map((r:any)=>({id:r.id,name:r.name}))} departments={(departments||[]).filter((d:any)=>d.is_active).map((d:any)=>({id:d.id,name:d.name}))} />}</td></tr>)}</tbody></table></div> : <EmptyState title="No team members found" description="Invite-only profiles appear here after the administrator provisions an account." />}</div>
    <div className="mt-5 grid gap-5 md:grid-cols-2"><section className="panel p-5"><div className="flex items-center justify-between gap-2"><h2 className="text-[11px] font-semibold text-zinc-200">Departments</h2><DirectoryItemForm kind="department" /></div><div className="mt-3 flex flex-wrap gap-2">{departments?.map((department:any)=><div key={department.id} className="flex items-center gap-2 rounded-lg border border-white/[.07] bg-white/[.025] px-3 py-2 text-[10px] text-zinc-300"><span>{department.name}</span><DirectoryItemActions kind="department" item={department}/></div>)}</div></section><section className="panel p-5"><div className="flex items-center justify-between gap-2"><h2 className="text-[11px] font-semibold text-zinc-200">Dynamic roles</h2><DirectoryItemForm kind="role" /></div><div className="mt-3 flex flex-wrap gap-2">{roles?.map((role:any)=><div key={role.id} className="flex items-center gap-2 rounded-lg border border-white/[.07] bg-white/[.025] px-3 py-2 text-[10px] text-zinc-300"><span>{humanize(role.name)}</span><DirectoryItemActions kind="role" item={role}/></div>)}</div></section></div>
  </>;
}
