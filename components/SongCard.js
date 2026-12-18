"use client";
import { memo } from "react";
import Link from "next/link";
import { useActions, useCurrentId } from "./PlayerProvider";
import Cover from "./Cover";
import SongMenu from "./SongMenu";
import { Play, Heart } from "./icons";
import { fmt, moodInfo } from "@/lib/moods";
function SongCard({ track, queue, index = 0, liked, onLike, smart = true, isHistory = false, isSearchResult = false }) {
  const a = useActions(), curId = useCurrentId();
  const active = curId === track.track_id;
  const m = moodInfo(track.mood_tags);
  // When queue is provided and we're in history/search results context, play from current position
  // Otherwise, if smart is true, use playSmart for related songs
  const handlePlay = () => {
    if (isHistory && queue && queue.length > 0) {
      // Play from current position in the history queue, record with source='history'
      a.play(track, queue, index, false, { source: 'history' });
    } else if (isSearchResult && queue && queue.length > 0) {
      // Play from current position in the search results queue, record with source='history'
      a.play(track, queue, index, false, { source: 'history' });
    } else if (smart) {
      a.playSmart(track);
    } else {
      a.play(track, queue || [track], index);
    }
  };
  return <div className="glass p-3 flex gap-3 items-center group" style={{ borderLeft: `10px solid ${m.color}` }}>
    <button onClick={handlePlay} aria-label={`Play ${track.name}`} className="relative w-16 h-16 shrink-0 rounded-xl border-2 border-line overflow-hidden">
      <Cover track={track} />
      <span className={`absolute inset-0 flex items-center justify-center bg-black/50 text-white transition ${active ? "opacity-100 pulse-ring" : "opacity-0 group-hover:opacity-100"}`}><Play /></span>
    </button>
    <div className="min-w-0 flex-1">
      <p className="truncate font-medium">{track.name}</p>
      <p className="truncate text-sm text-mute">{track.artist}</p>
      {track.album && (track.album_id ? <Link href={`/album/${track.album_id}`} className="block truncate text-xs text-mute underline">{track.album}</Link> : <p className="truncate text-xs text-mute">{track.album}</p>)}
      {m.label && <span className="inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full text-white" style={{ background: m.color }}>{m.label}</span>}
    </div>
    {track.duration > 0 && <span className="text-xs text-mute">{fmt(track.duration)}</span>}
    {onLike && <button onClick={() => onLike(track)} aria-label="Like"><Heart on={liked} /></button>}
    <SongMenu track={track} isHistory={isHistory} onRemove={(id) => a.removeFromHistory(id)} className="opacity-0 group-hover:opacity-100 focus:opacity-100 [@media(hover:none)]:opacity-100" />
  </div>;
}
export default memo(SongCard);
