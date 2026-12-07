"use client";
import { useEffect, useState } from "react";
export default function ThemeToggle(){
  const [dark,setDark]=useState(false);
  useEffect(()=>{setDark(document.documentElement.classList.contains("dark"));},[]);
  const toggle=()=>{const d=!dark;setDark(d);document.documentElement.classList.toggle("dark",d);try{localStorage.setItem("theme",d?"dark":"light");}catch{}};
  return <button onClick={toggle} aria-label="Switch light or dark theme" className="fixed top-2 right-3 md:top-3 z-40 w-10 h-10 rounded-full border-2 border-line bg-card flex items-center justify-center text-lg">{dark?"☀":"☾"}</button>;
}
