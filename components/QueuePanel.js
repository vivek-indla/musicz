"use client";
import { useState } from "react";
import { usePlayer, useTime } from "./PlayerProvider";
import Cover from "./Cover";
import LyricsView from "./LyricsView";
export default function QueuePanel({ open, onClose }) {
  const p = usePlayer();
  const time = useTime();
  const [tab, setTab] = useState("lyrics");
  if (!open) return null;
  const t = p.currentTrack, up = p.queue.slice(p.queueIndex + 1);
  const tabBtn = (id, label) => <button onClick={() => setTab(id)} className={`flex-1 py-2 font-medium border-2 border-line rounded-xl ${tab === id ? "bg-accent text-white" : "bg-card"}`}>{label}</button>;
  return (
    <div className="fixed top-0 right-0 bottom-36 md:bottom-20 w-full md:w-[28rem] z-40 bg-bg border-l-2 border-line flex flex-col" role="dialog" aria-label="Now playing">
      <div className="flex items-center gap-3 p-4 border-b-2 border-line">
        <div className="w-14 h-14 rounded-xl border-2 border-line overflow-hidden shrink-0 bg-soft">{t && <Cover key={t.track_id} track={t} />}</div>
        <div className="min-w-0 flex-1"><p className="font-bold truncate">{t?.name || "Nothing playing"}</p><p className="text-mute text-sm truncate">{t ? [t.artist, t.album].filter(Boolean).join(" · ") : "Pick a song"}</p></div>
        <button onClick={onClose} aria-label="Close" className="border-2 border-line rounded-full w-9 h-9 shrink-0">✕</button>
      </div>
      <div className="flex gap-2 p-3">{tabBtn("lyrics", "Lyrics")}{tabBtn("queue", `Up next${up.length ? ` (${up.length})` : ""}`)}</div>
      <div className="flex-1 overflow-y-auto p-4">
        {tab === "lyrics" ? <LyricsView track={t} time={time} /> : (
          <div className="space-y-2">
            {up.map((q, i) => (
              <button key={q.track_id + i} onClick={() => p.jump(p.queueIndex + 1 + i)} className="glass w-full p-2 flex gap-3 items-center text-left">
                <div className="w-10 h-10 rounded-lg border-2 border-line overflow-hidden shrink-0"><Cover track={q} /></div>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{q.name}</p><p className="truncate text-xs text-mute">{q.artist}</p></div>
                {q.reason && <span className="text-[10px] px-2 py-0.5 rounded-full bg-soft border border-line shrink-0">{q.reason}</span>}
              </button>
            ))}
            {p.queueLoading && [0, 1, 2].map((i) => <div key={i} className="skeleton h-14" />)}
            {!p.queueLoading && up.length === 0 && <p className="text-mute text-sm">Nothing queued yet. Same album, same artists and your favourite artists show up here.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
