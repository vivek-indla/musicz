"use client";
import { memo } from "react";
import { useActions, useCurrentId } from "./PlayerProvider";
import Cover from "./Cover";
import SongMenu from "./SongMenu";
import { Play } from "./icons";
function TrackTile({ track }) {
  const a = useActions(), cur = useCurrentId();
  return (
    <div className="w-40 sm:w-44 shrink-0 snap-start group relative">
      <button onClick={() => a.playSmart(track)} className="block w-full text-left">
        <div className="relative aspect-square rounded-xl border-2 border-line overflow-hidden bg-soft transition group-hover:-translate-y-1 group-hover:shadow-[4px_4px_0_rgb(var(--line))]">
          <Cover track={track} />
          <span className={`absolute right-2 bottom-2 w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center transition ${cur === track.track_id ? "opacity-100 pulse-ring" : "opacity-0 group-hover:opacity-100"}`}><Play /></span>
        </div>
        <p className="mt-2 text-sm font-medium truncate">{track.name}</p>
        <p className="text-xs text-mute truncate">{track.artist}</p>
      </button>
      <div className="absolute top-1.5 right-1.5"><SongMenu track={track} className="bg-card border-2 border-line opacity-0 group-hover:opacity-100 focus:opacity-100 [@media(hover:none)]:opacity-100" /></div>
    </div>
  );
}
export default memo(TrackTile);
