"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Unable to verify your session.");
      const { data: profile, error: profileError } = await supabase.from("profiles").select("is_active").eq("id", user.id).single();
      if (profileError || !profile?.is_active) { await supabase.auth.signOut(); throw new Error("Your account is inactive or has not been provisioned. Contact your administrator."); }
      router.push("/dashboard"); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Sign in failed. Please try again."); }
    finally { setLoading(false); }
  }

  return <form onSubmit={handleSubmit} className="space-y-4">
    <label className="block"><span className="mb-2 block text-[11px] font-medium text-zinc-400">Work email</span><span className="input-wrap"><Mail size={15} /><input autoComplete="username" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@cozmek.com" /></span></label>
    <label className="block"><span className="mb-2 flex items-center justify-between text-[11px] font-medium text-zinc-400"><span>Password</span><Link href="/forgot-password" className="text-[10px] text-[#b99cff] hover:text-white">Forgot password?</Link></span><span className="input-wrap"><LockKeyhole size={15} /><input autoComplete="current-password" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" /><button type="button" className="text-zinc-600 hover:text-zinc-300" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button></span></label>
    {error && <div role="alert" className="rounded-lg border border-red-500/20 bg-red-500/[0.07] px-3 py-2.5 text-[11px] leading-5 text-red-300">{error}</div>}
    <button disabled={loading} className="button-primary mt-2 w-full justify-center py-3">{loading ? <LoaderCircle size={15} className="animate-spin" /> : <>Sign in to workspace <ArrowRight size={15} /></>}</button>
    <p className="pt-1 text-center text-[10px] text-zinc-600">Access is invite-only. Contact your workspace administrator for an account.</p>
  </form>;
}
