"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle } from "lucide-react";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/actions/notifications";

export function MarkOneRead({ id }: { id:string }) {
  const router=useRouter(); const [pending,start]=useTransition();
  return <button disabled={pending} onClick={()=>start(async()=>{await markNotificationRead(id);router.refresh();})} className="button-secondary min-h-[28px] px-2 text-[9px]">{pending?<LoaderCircle size={11} className="animate-spin"/>:<Check size={11}/>} Mark read</button>;
}
export function MarkAllRead() {
  const router=useRouter(); const [pending,start]=useTransition();
  return <button disabled={pending} onClick={()=>start(async()=>{await markAllNotificationsRead();router.refresh();})} className="button-secondary">{pending?<LoaderCircle size={12} className="animate-spin"/>:<Check size={12}/>} Mark all as read</button>;
}
