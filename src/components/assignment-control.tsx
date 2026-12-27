"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, UserPlus, UserMinus } from "lucide-react";
import { assignTask, unassignTask } from "@/lib/actions/assignments";

export function AssignmentControl({ taskId, members, currentIds, disabled }: { taskId:string; members:{id:string;full_name:string;role_id:string|null}[]; currentIds:string[]; disabled?:boolean }) {
  const router=useRouter();
  const [selected,setSelected]=useState("");
  const [error,setError]=useState("");
  const [pending,start]=useTransition();
  const available=members.filter(m=>!currentIds.includes(m.id));
  async function save(){if(!selected)return;setError("");start(async()=>{const result=await assignTask(taskId,selected);if(result.error)setError(result.error);else{setSelected("");router.refresh();}});}
  async function remove(profileId:string){if(!window.confirm("Remove this employee from the task?"))return;setError("");start(async()=>{const result=await unassignTask(taskId,profileId);if(result.error)setError(result.error);else router.refresh();});}
  if(disabled)return <span className="text-[9px] text-zinc-700">Assignment locked for the current task status</span>;
  const assigned=members.filter(m=>currentIds.includes(m.id));
  return <div className="min-w-[190px] space-y-1.5"><div className="flex gap-1.5"><select className="form-field min-h-[30px] py-1 text-[9px]" value={selected} onChange={e=>setSelected(e.target.value)}><option value="">{currentIds.length?"Add another assignee":"Choose assignee"}</option>{available.map(m=><option key={m.id} value={m.id}>{m.full_name}</option>)}</select><button disabled={!selected||pending} onClick={save} className="button-secondary min-h-[30px] px-2" title="Assign task">{pending?<LoaderCircle size={12} className="animate-spin"/>:currentIds.length?<UserPlus size={12}/>:<Check size={12}/>}</button></div>{assigned.length>0&&<div className="flex flex-wrap justify-end gap-1">{assigned.map(member=><button key={member.id} type="button" disabled={pending} onClick={()=>remove(member.id)} className="inline-flex items-center gap-1 rounded-md border border-white/[.08] bg-white/[.025] px-1.5 py-1 text-[8px] text-zinc-400 hover:border-red-500/30 hover:text-red-200" title={`Unassign ${member.full_name}`}><UserMinus size={10}/>{member.full_name}</button>)}</div>}{error&&<div className="mt-1 text-[9px] text-red-300">{error}</div>}</div>;
}
