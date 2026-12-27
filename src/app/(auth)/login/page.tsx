import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Clapperboard, ShieldCheck, Workflow, Zap } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { getProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  const { profile } = await getProfile();
  if (profile) redirect("/dashboard");
  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#08080a] px-4 py-12">
    <div className="soft-grid pointer-events-none absolute inset-0 opacity-40" />
    <div className="pointer-events-none absolute -left-40 top-[-180px] h-[480px] w-[480px] rounded-full bg-[#4b00c1]/20 blur-[120px]" />
    <div className="pointer-events-none absolute -bottom-40 right-[-100px] h-[480px] w-[480px] rounded-full bg-[#4b00c1]/10 blur-[120px]" />
    <div className="relative grid w-full max-w-[920px] overflow-hidden rounded-[20px] border border-white/[0.09] bg-[#0d0d11]/95 shadow-[0_25px_100px_rgba(0,0,0,.5)] md:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden min-h-[590px] flex-col justify-between overflow-hidden border-r border-white/[0.07] bg-[#0a0a0d] p-10 md:flex">
        <div className="absolute inset-0 soft-grid opacity-40" /><div className="absolute left-[-100px] top-[150px] h-[330px] w-[330px] rounded-full bg-[#4b00c1]/20 blur-[90px]" />
        <div className="relative flex items-center gap-3"><div className="brand-mark h-10 w-10"><Clapperboard size={22} /></div><div><div className="text-[14px] font-bold tracking-[.18em]">COZMEK</div><div className="mt-0.5 text-[9px] font-semibold tracking-[.24em] text-zinc-500">MEDIA FLOW</div></div></div>
        <div className="relative"><div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#8d5cff]/20 bg-[#4b00c1]/10 px-3 py-1.5 text-[9px] font-semibold tracking-[.12em] text-[#c3aaff]"><span className="h-1.5 w-1.5 rounded-full bg-[#a77aff]" /> CREATIVE OPERATIONS, CONNECTED</div><h1 className="max-w-[380px] text-[39px] font-semibold leading-[1.08] tracking-[-.055em]">From first frame to <span className="text-[#a77aff]">final publish.</span></h1><p className="mt-4 max-w-[340px] text-[12px] leading-6 text-zinc-500">One connected workspace for every brief, creative handoff, approval and campaign.</p>
          <div className="mt-9 space-y-3"><div className="flex items-center gap-3 rounded-xl border border-white/[.07] bg-white/[.025] p-3"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4b00c1]/20 text-[#c5aaff]"><Workflow size={15} /></div><div><div className="text-[11px] font-semibold text-zinc-200">Automated workflows</div><div className="mt-0.5 text-[9px] text-zinc-600">Less chasing. Clear handoffs.</div></div></div><div className="flex items-center gap-3 rounded-xl border border-white/[.07] bg-white/[.025] p-3"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-300"><ShieldCheck size={15} /></div><div><div className="text-[11px] font-semibold text-zinc-200">Controlled approvals</div><div className="mt-0.5 text-[9px] text-zinc-600">Every version, decision and owner tracked.</div></div></div></div>
        </div>
        <div className="relative flex items-center justify-between text-[9px] text-zinc-700"><span>COZMEK INTERNAL WORKSPACE</span><span>BUILD · REVIEW · PUBLISH</span></div>
      </section>
      <section className="flex min-h-[590px] flex-col justify-center px-7 py-10 sm:px-12">
        <div className="mb-10 flex items-center gap-3 md:hidden"><div className="brand-mark"><Clapperboard size={20} /></div><div><div className="text-[13px] font-bold tracking-[.16em]">COZMEK</div><div className="text-[9px] tracking-[.22em] text-zinc-500">MEDIA FLOW</div></div></div>
        <div className="mb-8"><div className="mb-2 flex items-center gap-2 text-[10px] font-semibold tracking-[.18em] text-[#b99cff]"><Zap size={12} /> YOUR WORKSPACE</div><h2 className="text-[27px] font-semibold tracking-[-.04em]">Welcome back.</h2><p className="mt-2 text-[11px] text-zinc-500">Sign in with your Cozmek team account to continue.</p></div>
        <LoginForm />
        <div className="mt-auto pt-10 text-center text-[9px] text-zinc-700">Secure team access <span className="mx-1.5">·</span> Invite-only workspace</div>
      </section>
    </div>
  </main>;
}
