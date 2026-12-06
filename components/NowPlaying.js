"use client";
import { useEffect, useState } from "react";
import { usePlayer, useTime } from "./PlayerProvider";
import Cover from "./Cover";
import LyricsView from "./LyricsView";
import SleepTimer from "./SleepTimer";
import { SkipBack, SkipForward, Play, Pause, ChevronDown, Volume } from "./icons";
const ft = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
export default function NowPlaying({ open, onClose }) {
  const p = usePlayer(), time = useTime();
  const [tab, setTab] = useState("lyrics");
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k); document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open]);
  if (!open) return null;
  const t = p.currentTrack, up = p.queue.slice(p.queueIndex + 1);
  const tint = p.arc?.colors?.[p.queueIndex] || "rgb(var(--accent))";
  const tabBtn = (id, label) => <button onClick={() => setTab(id)} className={`flex-1 py-2 font-medium border-2 border-line rounded-xl ${tab === id ? "bg-accent text-white" : "bg-card"}`}>{label}</button>;
  return (
    <div role="dialog" aria-modal="true" aria-label="Now playing" className="fixed inset-0 z-[60] bg-bg overflow-y-auto">
      <div className="h-2 transition-colors duration-1000" style={{ background: tint }} />
      <div className="max-w-6xl mx-auto p-4 md:p-8">
        <div className="flex items-center justify-between mb-5">
          <button onClick={onClose} aria-label="Close now playing" className="w-11 h-11 rounded-full border-2 border-line bg-card flex items-center justify-center"><ChevronDown /></button>
          <p className="font-bold uppercase text-xs tracking-widest">Now playing</p><span className="w-11" />
        </div>
        <div className="grid gap-8 lg:grid-cols-2 items-start">
          <div className="text-center lg:text-left">
            <div className="w-full max-w-xs sm:max-w-sm lg:max-w-md mx-auto lg:mx-0 aspect-square rounded-2xl border-2 border-line overflow-hidden bg-soft" style={{ boxShadow: `8px 8px 0 ${tint}` }}>{t && <Cover key={t.track_id} track={t} />}</div>
            <h2 className="text-2xl md:text-3xl font-black mt-6 break-words">{t?.name || "Nothing playing"}</h2>
            <p className="text-mute text-lg">{t?.artist}</p>
            {t?.album && <p className="text-mute text-sm">{t.album}</p>}
            <div className="mt-5 max-w-md mx-auto lg:mx-0">
              <input type="range" min="0" max={p.duration || 1} value={Math.min(time, p.duration || 1)} onChange={(e) => p.seek(+e.target.value)} className="w-full accent-accent" aria-label="Seek" />
              <div className="flex justify-between text-xs text-mute"><span>{ft(time)}</span><span>{ft(p.duration)}</span></div>
              <div className="flex items-center justify-center lg:justify-start gap-5 mt-3">
                <button onClick={p.prev} aria-label="Previous"><SkipBack /></button>
                <button onClick={p.toggle} aria-label={p.isPlaying ? "Pause" : "Play"} className={`w-16 h-16 rounded-full bg-accent text-white flex items-center justify-center border-2 border-line ${p.isPlaying ? "pulse-ring" : ""}`}>{p.isPlaying ? <Pause /> : <Play />}</button>
                <button onClick={p.next} aria-label="Next"><SkipForward /></button>
                <SleepTimer />
              </div>
              <div className="hidden md:flex items-center gap-2 mt-4"><Volume /><input type="range" min="0" max="100" value={p.volume} onChange={(e) => p.setVolume(+e.target.value)} className="w-40 accent-accent" aria-label="Volume" /></div>
            </div>
          </div>
          <div>
            <div className="flex gap-2 mb-3">{tabBtn("lyrics", "Lyrics")}{tabBtn("queue", `Up next${up.length ? ` (${up.length})` : ""}`)}</div>
            <div className="lg:max-h-[72vh] lg:overflow-y-auto pr-1">
              {tab === "lyrics" ? <LyricsView track={t} time={time} /> : (
                <div className="space-y-2">
                  {up.map((q, i) => (
                    <button key={q.track_id + i} onClick={() => p.jump(p.queueIndex + 1 + i)} className="glass w-full p-2 flex gap-3 items-center text-left">
                      <div className="w-12 h-12 rounded-lg border-2 border-line overflow-hidden shrink-0"><Cover track={q} /></div>
                      <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{q.name}</p><p className="truncate text-xs text-mute">{q.artist}</p></div>
                      {q.reason && <span className="text-[10px] px-2 py-0.5 rounded-full bg-soft border border-line shrink-0">{q.reason}</span>}
                    </button>
                  ))}
                  {p.queueLoading && [0, 1, 2].map((i) => <div key={i} className="skeleton h-16" />)}
                  {!p.queueLoading && !up.length && <p className="text-mute text-sm">Nothing queued yet.</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
