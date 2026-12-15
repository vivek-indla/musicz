"use client";
import { useState } from "react";
import { usePlayer, useTime } from "./PlayerProvider";
import MoodArc from "./MoodArc";
import Cover from "./Cover";
import NowPlaying from "./NowPlaying";
import SleepTimer from "./SleepTimer";
import { SkipBack, SkipForward, Play, Pause, ChevronDown, Volume } from "./icons";
export default function Player() {
  const p = usePlayer(), time = useTime(), t = p.currentTrack || p.prevTrack;
  const [open, setOpen] = useState(false);
  const pct = p.duration ? Math.min(100, (time / p.duration) * 100) : 0;
  return (
    <>
      <NowPlaying open={open} onClose={() => setOpen(false)} />
      <div className="fixed bottom-14 md:bottom-0 md:left-56 left-0 right-0 z-50 bg-card border-t-2 border-line">
        {p.arc && <MoodArc queueIndex={p.queueIndex} total={p.queue.length} colors={p.arc.colors} />}
        {p.notice && <p className="text-xs text-center text-red-500 px-3 pt-2" role="alert">{p.notice}</p>}
        <div className="h-1 bg-soft"><div className="h-full bg-accent" style={{ width: pct + "%" }} /></div>
        <div className="flex items-center gap-3 p-2 sm:p-3">
          <button onClick={() => setOpen(true)} aria-label="Open full player" className="flex items-center gap-3 min-w-0 flex-1 text-left">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-2 border-line overflow-hidden shrink-0 bg-soft">{t && <Cover key={t.track_id} track={t} />}</div>
            <div className="min-w-0"><p className="truncate font-medium text-sm sm:text-base">{t?.name || "Nothing playing"}</p><p className="truncate text-xs sm:text-sm text-mute">{p.loading ? "Loading…" : (t?.artist || "Pick a song")}</p></div>
          </button>
          <SleepTimer />
          <div className="flex items-center gap-2 sm:gap-4">
            <button aria-label="Previous" onClick={p.prev} className="hidden xs:block sm:block"><SkipBack /></button>
            <button aria-label={p.isPlaying ? "Pause" : "Play"} onClick={p.toggle} className={`w-11 h-11 rounded-full bg-accent text-white flex items-center justify-center border-2 border-line ${p.isPlaying ? "pulse-ring" : ""}`}>{p.isPlaying ? <Pause /> : <Play />}</button>
            <button aria-label="Next" onClick={p.next}><SkipForward /></button>
          </div>
          <div className="hidden lg:flex items-center gap-2 w-36"><Volume /><input type="range" min="0" max="100" value={p.volume} onChange={(e) => p.setVolume(+e.target.value)} className="flex-1 accent-accent" aria-label="Volume" /></div>
          <button onClick={() => setOpen(true)} aria-label="Expand player" className="hidden sm:flex w-9 h-9 rounded-full border-2 border-line items-center justify-center" style={{ transform: "rotate(180deg)" }}><ChevronDown /></button>
        </div>
      </div>
    </>
  );
}
