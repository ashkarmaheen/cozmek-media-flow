import type { Metadata } from "next";
import { KeyRound } from "lucide-react";
import { ResetPasswordForm } from "@/components/password-forms";

export const metadata:Metadata={title:"Set new password"};
export default function ResetPasswordPage(){return <main className="flex min-h-screen items-center justify-center bg-[#08080a] px-4 py-10"><div className="w-full max-w-[420px] rounded-2xl border border-white/[.08] bg-[#111115] p-7 sm:p-9"><div className="brand-mark mb-6"><KeyRound size={19}/></div><div className="text-[10px] font-bold tracking-[.18em] text-[#b99cff]">ACCOUNT RECOVERY</div><h1 className="mt-2 text-[25px] font-semibold tracking-tight">Choose a new password</h1><p className="mb-7 mt-2 text-[11px] leading-5 text-zinc-500">Use a strong password you don’t use anywhere else.</p><ResetPasswordForm/></div></main>}
