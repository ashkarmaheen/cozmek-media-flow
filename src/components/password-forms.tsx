"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export function ForgotPasswordForm() {
  const [email,setEmail]=useState("");const [message,setMessage]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");setMessage("");try{const supabase=createClient();const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/auth/callback?next=/reset-password`});if(error)throw error;setMessage("If an account exists for that email, a password reset link has been sent.");}catch(err){setError(err instanceof Error?err.message:"Unable to send the reset link.");}finally{setBusy(false);}}
  return <form onSubmit={submit} className="space-y-4"><label className="block"><span className="mb-2 block text-[11px] font-medium text-zinc-400">Work email</span><span className="input-wrap"><Mail size={15}/><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@cozmek.com"/></span></label>{error&&<p className="text-[10px] text-red-300">{error}</p>}{message&&<p role="status" className="rounded-lg border border-emerald-500/20 bg-emerald-500/[.06] p-3 text-[10px] leading-5 text-emerald-300">{message}</p>}<button disabled={busy} className="button-primary w-full">{busy?<LoaderCircle size={14} className="animate-spin"/>:<>Send reset link <ArrowRight size={14}/></>}</button><Link href="/login" className="inline-flex items-center gap-1.5 text-[10px] text-zinc-500 hover:text-white"><ArrowLeft size={12}/> Back to sign in</Link></form>;
}

export function ResetPasswordForm() {
  const router=useRouter();const [password,setPassword]=useState("");const [confirm,setConfirm]=useState("");const [error,setError]=useState("");const [done,setDone]=useState(false);const [busy,setBusy]=useState(false);
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setError("");if(password.length<10){setError("Use at least 10 characters for your new password.");return;}if(password!==confirm){setError("The passwords do not match.");return;}setBusy(true);try{const supabase=createClient();const {error}=await supabase.auth.updateUser({password});if(error)throw error;setDone(true);router.push("/dashboard");router.refresh();}catch(err){setError(err instanceof Error?err.message:"Unable to update password.");}finally{setBusy(false);}}
  return <form onSubmit={submit} className="space-y-4"><label className="block"><span className="mb-2 block text-[11px] font-medium text-zinc-400">New password</span><span className="input-wrap"><LockKeyhole size={15}/><input type="password" autoComplete="new-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 10 characters"/></span></label><label className="block"><span className="mb-2 block text-[11px] font-medium text-zinc-400">Confirm password</span><span className="input-wrap"><LockKeyhole size={15}/><input type="password" autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Re-enter your password"/></span></label>{error&&<p className="text-[10px] text-red-300">{error}</p>}{done&&<p className="text-[10px] text-emerald-300">Password updated. Redirecting to your workspace…</p>}<button disabled={busy} className="button-primary w-full">{busy?<LoaderCircle size={14} className="animate-spin"/>:<>Update password <ArrowRight size={14}/></>}</button></form>;
}
