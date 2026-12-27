"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Plus, Send, UserPlus, UserX, UserCheck } from "lucide-react";
import { createTeamDirectoryItem, inviteTeamMember, updateTeamMember, setTeamMemberActive } from "@/lib/actions/team";

type Choice = { id: string; name: string };

export function InviteMemberForm({ roles, departments }: { roles: Choice[]; departments: Choice[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  function submit(formData: FormData) {
    setError(""); setMessage("");
    start(async () => {
      const result = await inviteTeamMember(formData);
      if (result.error) setError(result.error);
      else { setMessage("Invitation sent successfully."); setOpen(false); router.refresh(); }
    });
  }
  return <>
    <button type="button" className="button-primary" onClick={() => setOpen(true)}><UserPlus size={14}/> Invite member</button>
    {message && <span role="status" className="sr-only">{message}</span>}
    {open && <div className="modal-backdrop"><div className="modal-panel w-full max-w-[460px] rounded-2xl border border-white/10 bg-[#111115]">
      <div className="border-b border-white/[.06] px-5 py-4"><div className="text-sm font-semibold">Invite a team member</div><p className="mt-1 text-[10px] text-zinc-500">Supabase sends a secure invitation email. Access is not created through public registration.</p></div>
      <form action={submit} className="space-y-3 p-5">
        <label className="block"><span className="form-label">Full name *</span><input className="form-field" name="full_name" required minLength={2} maxLength={100} placeholder="Team member name"/></label>
        <label className="block"><span className="form-label">Work email *</span><input className="form-field" type="email" name="email" required placeholder="name@cozmek.com"/></label>
        <div className="grid gap-3 sm:grid-cols-2"><label className="block"><span className="form-label">Role *</span><select className="form-field" name="role_id" required defaultValue=""><option value="" disabled>Select role</option>{roles.map((item)=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className="block"><span className="form-label">Department *</span><select className="form-field" name="department_id" required defaultValue=""><option value="" disabled>Select department</option>{departments.map((item)=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label></div>
        {error && <p role="alert" className="text-[10px] text-red-300">{error}</p>}
        <div className="flex justify-end gap-2 border-t border-white/[.06] pt-3"><button type="button" className="button-secondary" onClick={()=>setOpen(false)}>Cancel</button><button disabled={pending || !roles.length || !departments.length} className="button-primary">{pending?<LoaderCircle size={13} className="animate-spin"/>:<Send size={13}/>} Send invitation</button></div>
        {(!roles.length || !departments.length) && <p className="text-[9px] text-amber-300">Create at least one role and one department before inviting a member.</p>}
      </form>
    </div></div>}
  </>;
}

export function DirectoryItemForm({ kind }: { kind: "role" | "department" }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  function submit(formData: FormData) {
    formData.set("kind", kind); setError("");
    start(async () => {
      const result = await createTeamDirectoryItem(formData);
      if (result.error) setError(result.error);
      else { setOpen(false); router.refresh(); }
    });
  }
  return <>
    <button type="button" onClick={()=>setOpen(true)} className="button-secondary min-h-[30px] px-2.5 text-[9px]"><Plus size={12}/> Add {kind}</button>
    {open && <div className="modal-backdrop"><div className="modal-panel w-full max-w-[380px] rounded-xl border border-white/10 bg-[#111115] p-5"><div className="text-sm font-semibold">Create {kind}</div><form action={submit} className="mt-4 space-y-3"><label className="block"><span className="form-label">Name *</span><input name="name" className="form-field" required minLength={2} maxLength={80}/></label><label className="block"><span className="form-label">Description</span><textarea name="description" className="form-field min-h-[70px] resize-y" maxLength={300}/></label>{error&&<p role="alert" className="text-[10px] text-red-300">{error}</p>}<div className="flex justify-end gap-2"><button type="button" className="button-secondary" onClick={()=>setOpen(false)}>Cancel</button><button disabled={pending} className="button-primary">{pending?<LoaderCircle size={12} className="animate-spin"/>:<Plus size={12}/>} Create</button></div></form></div></div>}
  </>;
}

export function TeamMemberEditor({ member, roles, departments }: { member: { id: string; full_name: string; role_id: string | null; department_id: string | null; is_active: boolean }; roles: Choice[]; departments: Choice[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  function submit(formData: FormData) {
    setError("");
    start(async () => {
      const result = await updateTeamMember(formData);
      if (result.error) setError(result.error); else router.refresh();
    });
  }
  function toggleActive() {
    const next = !member.is_active;
    if (member.is_active && !window.confirm("Remove this employee's access? Their previous tasks and approval history will be kept.")) return;
    setError("");
    start(async () => { const result = await setTeamMemberActive(member.id, next); if (result.error) setError(result.error); else router.refresh(); });
  }
  return <div className="min-w-[270px] space-y-1.5">
    <form action={submit} className="space-y-1.5">
      <input type="hidden" name="member_id" value={member.id}/>
      <label className="block"><span className="form-label">Employee name</span><input className="form-field min-h-[29px] py-1 text-[9px]" name="full_name" required minLength={2} maxLength={100} defaultValue={member.full_name}/></label>
      <div className="grid grid-cols-2 gap-1.5"><select aria-label="Role" name="role_id" className="form-field min-h-[29px] py-1 text-[9px]" defaultValue={member.role_id || ""} required><option value="" disabled>Role</option>{roles.map((r)=><option key={r.id} value={r.id}>{r.name}</option>)}</select><select aria-label="Department" name="department_id" className="form-field min-h-[29px] py-1 text-[9px]" defaultValue={member.department_id || ""} required><option value="" disabled>Department</option>{departments.map((d)=><option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
      <div className="flex items-center gap-2"><select aria-label="Account status" name="is_active" defaultValue={String(member.is_active)} className="form-field min-h-[29px] py-1 text-[9px]"><option value="true">Active</option><option value="false">Inactive</option></select><button disabled={pending} className="button-secondary min-h-[29px] px-2 text-[9px]">{pending?<LoaderCircle size={11} className="animate-spin"/>:"Save access"}</button></div>
    </form>
    <button type="button" disabled={pending} onClick={toggleActive} className={`button-secondary min-h-[28px] px-2 text-[9px] ${member.is_active ? "border-red-500/20 text-red-300" : "border-emerald-500/20 text-emerald-300"}`}>{pending?<LoaderCircle size={11} className="animate-spin"/>:member.is_active?<UserX size={11}/>:<UserCheck size={11}/>} {member.is_active ? "Remove access (keep history)" : "Restore access"}</button>
    {error&&<p role="alert" className="text-[9px] text-red-300">{error}</p>}
  </div>;
}
