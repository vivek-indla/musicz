"use client";
import { MOODS } from "@/lib/moods";
export default function MoodPicker({value,onPick}){
  return <div className="flex flex-wrap gap-3">{Object.entries(MOODS).map(([m,c])=>
    <button key={m} onClick={()=>onPick(m)} style={{background:c,boxShadow:value===m?"4px 4px 0 rgb(var(--line))":"none",transform:value===m?"translate(-2px,-2px) scale(1.06)":"none"}}
      className="rounded-full px-5 py-2 font-medium capitalize text-white border-2 border-line transition hover:-translate-y-0.5">{m}</button>)}</div>;
}
