"use client";
import { useEffect, useRef, useState } from "react";
import { usePlayer } from "./PlayerProvider";
import { Moon } from "./icons";
const OPTS = [5, 10, 15, 30, 45, 60];
const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
export default function SleepTimer() {
  const p = usePlayer(), sl = p.sleep;
  const [open, setOpen] = useState(false), [custom, setCustom] = useState(""), [now, setNow] = useState(Date.now());
  const box = useRef(null);
  useEffect(() => { if (sl?.mode !== "time") return; setNow(Date.now()); const iv = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(iv); }, [sl]);
  useEffect(() => {
    if (!open) return;
    const f = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", f); document.addEventListener("touchstart", f);
    return () => { document.removeEventListener("mousedown", f); document.removeEventListener("touchstart", f); };
  }, [open]);
  const pick = (v) => { p.setSleep(v); setOpen(false); setCustom(""); };
  const label = sl?.mode === "time" ? mmss(sl.endsAt - now) : sl?.mode === "track" ? "End" : null;
  const item = "block w-full text-left px-3 py-2 rounded-lg hover:bg-soft";
  const customMin = Math.round(Number(custom));
  return (
    <div className="relative" ref={box}>
      <button onClick={() => setOpen((o) => !o)} aria-label="Sleep timer" aria-expanded={open} className={`flex items-center gap-1 h-9 px-2 rounded-full border-2 border-line ${sl ? "bg-accent text-white" : "bg-card"}`}>
        <Moon />{label && <span className="text-xs font-medium tabular-nums">{label}</span>}
      </button>
      {open && (
        <div role="menu" className="fixed left-3 right-3 bottom-[9.5rem] sm:absolute sm:bottom-full sm:left-auto sm:right-0 sm:w-60 sm:mb-2 bg-card border-2 border-line rounded-xl p-2 z-[70] shadow-[4px_4px_0_rgb(var(--line))]">
          <p className="px-2 py-1 text-xs font-bold uppercase text-mute">Sleep timer</p>
          {sl && <button role="menuitem" onClick={() => pick(null)} className={`${item} text-red-500 font-medium`}>Turn off timer</button>}
          {OPTS.map((m) => <button key={m} role="menuitem" onClick={() => pick(m)} className={item}>{m} minutes</button>)}
          <button role="menuitem" onClick={() => pick("track")} className={item}>End of this song</button>
          <div className="flex gap-2 p-2">
            <input type="number" min="1" max="480" inputMode="numeric" placeholder="Custom minutes" value={custom} onChange={(e) => setCustom(e.target.value)} className="flex-1 min-w-0 rounded-lg bg-bg border-2 border-line px-2 py-1 text-sm" aria-label="Custom minutes" />
            <button onClick={() => customMin >= 1 && customMin <= 480 && pick(customMin)} disabled={!(customMin >= 1 && customMin <= 480)} className="px-3 rounded-lg bg-accent text-white border-2 border-line text-sm disabled:opacity-50">Set</button>
          </div>
        </div>
      )}
    </div>
  );
}
