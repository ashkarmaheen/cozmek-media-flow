import Link from "next/link";
import type { ReactNode, ElementType } from "react";
import { ArrowUpRight, Inbox, Plus } from "lucide-react";
import { cn, humanize } from "@/lib/utils";

export function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div>{eyebrow && <div className="mb-2 text-[10px] font-bold tracking-[0.2em] text-[#a987ff]">{eyebrow}</div>}<h1 className="text-[25px] font-semibold tracking-[-0.04em] text-white sm:text-[29px]">{title}</h1>{description && <p className="mt-1.5 max-w-2xl text-[12px] leading-5 text-zinc-500">{description}</p>}</div>{action && <div className="shrink-0">{action}</div>}</div>;
}

export function StatCard({ label, value, hint, icon: Icon, tone = "violet" }: { label: string; value: number | string; hint?: string; icon: ElementType; tone?: "violet" | "blue" | "green" | "orange" }) {
  return <div className="panel stat-card"><div className="flex items-start justify-between"><div className="text-[11px] font-medium text-zinc-500">{label}</div><div className={cn("stat-icon", `stat-icon-${tone}`)}><Icon size={16} /></div></div><div className="mt-3 flex items-end justify-between"><div className="text-[27px] font-semibold tracking-[-0.04em] tabular-nums text-white">{value}</div>{hint && <div className="mb-1 text-[10px] text-zinc-600">{hint}</div>}</div></div>;
}

export function Panel({ title, subtitle, action, children, className }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={cn("panel overflow-hidden", className)}><div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4"><div><h2 className="text-[12px] font-semibold text-zinc-200">{title}</h2>{subtitle && <p className="mt-1 text-[10px] text-zinc-600">{subtitle}</p>}</div>{action}</div><div className="p-5">{children}</div></section>;
}

export function EmptyState({ title, description, href, actionLabel }: { title: string; description: string; href?: string; actionLabel?: string }) {
  return <div className="flex min-h-[210px] flex-col items-center justify-center px-4 py-8 text-center"><div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.025] text-zinc-500"><Inbox size={19} /></div><h3 className="text-[12px] font-semibold text-zinc-300">{title}</h3><p className="mt-1 max-w-sm text-[11px] leading-5 text-zinc-600">{description}</p>{href && <Link href={href} className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#b99cff] hover:text-white">{actionLabel || "Open"}<ArrowUpRight size={13} /></Link>}</div>;
}

export function StatusPill({ status }: { status: string }) {
  const key = status.toLowerCase();
  const tone = ["completed", "approved", "published"].includes(key) ? "success" : ["overdue", "revision_required", "cancelled"].includes(key) ? "danger" : ["in_progress", "active", "under_review", "submitted", "scheduled"].includes(key) ? "info" : "neutral";
  return <span className={`status-pill status-${tone}`}><span className="status-dot" />{humanize(status)}</span>;
}

export function ButtonLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="button-primary"><Plus size={14} />{children}</Link>;
}

export function TableHead({ children }: { children: ReactNode }) { return <th className="table-head">{children}</th>; }
