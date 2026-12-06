"use client";
import Link from "next/link";import { usePathname } from "next/navigation";
import { Home,Search,Shuffle,Library,User,Clock } from "./icons";
export const NAV=[["/","Home",Home],["/search","Search",Search],["/mood-shuffle","Mood shuffle",Shuffle],["/library","Library",Library],["/history","History",Clock],["/profile","Profile",User]];
export default function Sidebar(){const path=usePathname();
  return <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-56 flex-col gap-2 p-4 border-r-2 border-line bg-bg">
    <p className="text-2xl font-black tracking-tight text-accent mb-6">MUSICZ</p>
    {NAV.map(([h,l,Ic])=><Link key={h} href={h} className={`flex items-center gap-3 rounded-xl px-3 py-2 border-2 transition ${path===h?"border-line bg-card":"border-transparent hover:border-line"}`}><Ic/>{l}</Link>)}
  </aside>;}
