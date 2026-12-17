"use client";
import { useEffect, useState } from "react";
export default function SearchBar({onSearch, value: externalValue}){
  const [v,setV]=useState(externalValue || "");
  useEffect(()=>{
    const t=setTimeout(()=>onSearch(v.trim()),400);
    return()=>clearTimeout(t);
  },[v]);
  // Sync external value changes
  useEffect(()=>{
    if (externalValue !== undefined) setV(externalValue);
  },[externalValue]);
  return <div className="glow flex items-center gap-2 rounded-2xl bg-card border border-line px-4 py-3 transition">
    <input value={v} onChange={e=>setV(e.target.value)} placeholder="Search songs or artists" className="flex-1 bg-transparent outline-none" aria-label="Search"/>
    {v&&<button onClick={()=>setV("")} aria-label="Clear search" className="text-mute">✕</button>}
  </div>;
}
