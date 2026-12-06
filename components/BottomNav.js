"use client";
import Link from "next/link";import { usePathname } from "next/navigation";
import { NAV } from "./Sidebar";
export default function BottomNav(){const path=usePathname();
  return <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 h-14 flex justify-around items-center bg-bg border-t-2 border-line">
    {NAV.map(([h,l,Ic])=><Link key={h} href={h} aria-label={l} className={path===h?"text-accent":"text-mute"}><Ic/></Link>)}</nav>;}
