"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, LoaderCircle, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { createMarketingCampaign, deleteMarketingCampaign, updateMarketingCampaign } from "@/lib/actions/marketing";

type Campaign = { id: string; name: string; description?: string | null; status: string; start_date?: string | null; end_date?: string | null };

function CampaignFields({ campaign }: { campaign?: Campaign }) {
  return <>
    <label className="block"><span className="form-label">Campaign name *</span><input className="form-field" name="name" required minLength={2} maxLength={160} defaultValue={campaign?.name || ""} placeholder="e.g. December admissions campaign"/></label>
    <label className="block"><span className="form-label">Description</span><textarea className="form-field min-h-[75px]" name="description" maxLength={4000} defaultValue={campaign?.description || ""}/></label>
    <div className="grid grid-cols-3 gap-2"><label className="block"><span className="form-label">Status</span><select className="form-field" name="status" defaultValue={campaign?.status || "draft"}><option value="draft">Draft</option><option value="active">Active</option><option value="scheduled">Scheduled</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label><label className="block"><span className="form-label">Start</span><input className="form-field" type="date" name="start_date" defaultValue={campaign?.start_date || ""}/></label><label className="block"><span className="form-label">End</span><input className="form-field" type="date" name="end_date" defaultValue={campaign?.end_date || ""}/></label></div>
  </>;
}

export function MarketingCampaignCreateForm() {
  const router=useRouter();const [open,setOpen]=useState(false);const [error,setError]=useState("");const [pending,start]=useTransition();
  function save(formData:FormData){setError("");start(async()=>{const result=await createMarketingCampaign(formData);if(result.error)setError(result.error);else{setOpen(false);router.refresh();}});}
  return <><button type="button" className="button-secondary" onClick={()=>{setError("");setOpen(true);}}><CalendarPlus size={13}/> New campaign</button>{open&&<div className="modal-backdrop"><div className="modal-panel w-full max-w-[500px] rounded-2xl border border-white/10 bg-[#111115] p-5"><div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Create campaign</h2><button type="button" className="icon-button" onClick={()=>setOpen(false)}><X size={13}/></button></div><form action={save} className="mt-4 space-y-3"><CampaignFields/>{error&&<p className="text-[10px] text-red-300">{error}</p>}<div className="flex justify-end gap-2 border-t border-white/[.06] pt-3"><button type="button" className="button-secondary" onClick={()=>setOpen(false)}>Cancel</button><button disabled={pending} className="button-primary">{pending?<LoaderCircle size={12} className="animate-spin"/>:<Plus size={12}/>} Create campaign</button></div></form></div></div>}</>;
}

export function MarketingCampaignActions({ campaign }: { campaign: Campaign }) {
  const router=useRouter();const [open,setOpen]=useState(false);const [error,setError]=useState("");const [pending,start]=useTransition();
  function save(formData:FormData){setError("");start(async()=>{const result=await updateMarketingCampaign(campaign.id,formData);if(result.error)setError(result.error);else{setOpen(false);router.refresh();}});}
  function remove(){if(!window.confirm(`Delete campaign "${campaign.name}"? Existing social posts will be kept and unlinked from this campaign.`))return;setError("");start(async()=>{const result=await deleteMarketingCampaign(campaign.id);if(result.error)setError(result.error);else router.refresh();});}
  return <div className="flex items-center justify-end gap-1"><button type="button" className="icon-button h-7 w-7" title="Edit campaign" onClick={()=>{setError("");setOpen(true);}}><Pencil size={11}/></button><button type="button" className="icon-button h-7 w-7 border-red-500/20 text-red-300" title="Delete campaign" disabled={pending} onClick={remove}>{pending?<LoaderCircle size={11} className="animate-spin"/>:<Trash2 size={11}/>}</button>{error&&<span className="max-w-[160px] text-[9px] text-red-300">{error}</span>}{open&&<div className="modal-backdrop"><div className="modal-panel w-full max-w-[500px] rounded-2xl border border-white/10 bg-[#111115] p-5"><div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Edit campaign</h2><button type="button" className="icon-button" onClick={()=>setOpen(false)}><X size={13}/></button></div><form action={save} className="mt-4 space-y-3"><CampaignFields campaign={campaign}/>{error&&<p className="text-[10px] text-red-300">{error}</p>}<div className="flex justify-end gap-2 border-t border-white/[.06] pt-3"><button type="button" className="button-secondary" onClick={()=>setOpen(false)}>Cancel</button><button disabled={pending} className="button-primary">{pending?<LoaderCircle size={12} className="animate-spin"/>:<Save size={12}/>} Save changes</button></div></form></div></div>}</div>;
}
