"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Activity, BarChart3, Bell, CalendarDays, CheckCheck,
  CircleHelp, Clapperboard, Command, FileImage, FolderKanban, LayoutDashboard,
  LogOut, Menu, Megaphone, Users2, Workflow,
} from "lucide-react";
import { signOut } from "@/lib/actions/auth";
import { initials } from "@/lib/utils";

type UserProfile = { full_name: string; email: string; is_admin: boolean; avatar_url?: string | null };

const primaryLinks = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/tasks", label: "My tasks", icon: CheckCheck },
  { href: "/approvals", label: "Approvals", icon: Activity, adminOnly: true },
  { href: "/workflow", label: "Workflow definitions", icon: Workflow, adminOnly: true },
];
const workspaceLinks = [
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/marketing", label: "Marketing", icon: Megaphone },
  { href: "/files", label: "File library", icon: FileImage },
  { href: "/team", label: "Team", icon: Users2, adminOnly: true },
  { href: "/reports", label: "Reports", icon: BarChart3, adminOnly: true },
];

export function AppShell({ profile, children }: { profile: UserProfile; children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navGroups = [
    { title: "WORKSPACE", links: primaryLinks.filter((link) => !link.adminOnly || profile.is_admin) },
    { title: "MANAGE", links: workspaceLinks.filter((link) => !link.adminOnly || profile.is_admin) },
  ];

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[78px] items-center gap-3 border-b border-white/[0.07] px-5">
        <div className="brand-mark"><Clapperboard size={20} strokeWidth={2.2} /></div>
        <div className="min-w-0"><div className="text-[13px] font-bold tracking-[0.16em] text-white">COZMEK</div><div className="mt-0.5 text-[9px] font-semibold tracking-[0.24em] text-zinc-500">MEDIA FLOW</div></div>
        <span className="ml-auto rounded-md border border-white/10 px-1.5 py-1 text-[9px] font-semibold tracking-wider text-zinc-500">BETA</span>
      </div>
      <div className="px-3 pt-5">
        <div className="workspace-switch mb-5 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4b00c1]/20 text-[#b99cff]"><Command size={15} /></div>
          <div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold text-zinc-200">Cozmek Creative</div><div className="mt-0.5 text-[10px] text-zinc-500">Internal workspace</div></div>
          
        </div>
        {navGroups.map((group) => (
          <div className="mb-6" key={group.title}>
            <div className="mb-2 px-3 text-[9px] font-bold tracking-[0.18em] text-zinc-600">{group.title}</div>
            <nav className="space-y-1">
              {group.links.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
                return <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={`nav-link ${active ? "nav-link-active" : ""}`}><Icon size={16} strokeWidth={1.8} /><span>{label}</span></Link>;
              })}
            </nav>
          </div>
        ))}
      </div>
      <div className="mt-auto px-3 pb-4">
        {profile.is_admin && <div className="rounded-xl border border-white/[0.07] bg-gradient-to-br from-[#4b00c1]/15 to-transparent p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200"><CircleHelp size={14} className="text-[#b99cff]" /> Need a hand?</div>
          <p className="mt-1.5 text-[10px] leading-4 text-zinc-500">Review the versioned stages and dependency rules behind the production pipeline.</p>
          <Link href="/workflow" className="mt-2 inline-flex text-[10px] font-semibold text-[#c6adff] hover:text-white">View workflow definitions <span className="ml-1">↗</span></Link>
        </div>}
        <div className="mt-4 border-t border-white/[0.07] pt-3">
          <div className="flex items-center gap-2 rounded-xl px-2 py-2">
            <div className="avatar h-8 w-8 text-[10px]">{initials(profile.full_name)}</div>
            <div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold text-zinc-200">{profile.full_name}</div><div className="truncate text-[10px] text-zinc-500">{profile.is_admin ? "Administrator" : "Team member"}</div></div>
            <form action={signOut}><button title="Sign out" className="icon-button h-8 w-8"><LogOut size={14} /></button></form>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#08080a] text-white">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] border-r border-white/[0.07] bg-[#0b0b0e] lg:block">{sidebar}</aside>
      {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden"><button aria-label="Close menu" className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} /><aside className="relative h-full w-[280px] border-r border-white/10 bg-[#0b0b0e]">{sidebar}</aside></div>}
      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-white/[0.07] bg-[#08080a]/90 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3"><button className="icon-button lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={18} /></button><div className="hidden items-center gap-2 text-[11px] text-zinc-600 sm:flex"><span>Workspace</span><span>/</span><span className="font-medium text-zinc-300">{navGroups.flatMap((g) => g.links).find((l) => pathname === l.href || pathname.startsWith(`${l.href}/`))?.label || "Overview"}</span></div><div className="sm:hidden text-xs font-semibold tracking-widest text-zinc-300">COZMEK <span className="text-[#9d75ff]">/</span> FLOW</div></div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden text-[10px] font-medium tracking-[.1em] text-zinc-600 md:block">INTERNAL CREATIVE WORKSPACE</div>
            <Link href="/notifications" className="icon-button" aria-label="Notifications"><Bell size={16} /></Link>
            <div className="hidden h-7 w-px bg-white/10 sm:block" />
            <div className="avatar h-8 w-8 text-[10px]">{initials(profile.full_name)}</div>
            <div className="hidden sm:block"><div className="text-[11px] font-medium text-zinc-200">{profile.full_name}</div><div className="text-[9px] text-zinc-600">{profile.is_admin ? "Admin access" : "Member access"}</div></div>
            
          </div>
        </header>
        <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-7 sm:py-8 xl:px-10">{children}</main>
      </div>
    </div>
  );
}
