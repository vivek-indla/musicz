"use client";
import { useEffect, useRef, useState } from "react";
import { moodInfo } from "@/lib/moods";
const cache = new Map();
export default function Cover({ track }) {
  const [src, setSrc] = useState(cache.get(track.track_id) ?? track.cover ?? null);
  const tried = useRef(false);
  const lookup = () => {
    if (tried.current) return; tried.current = true;
    if (cache.has(track.track_id)) { setSrc(cache.get(track.track_id)); return; }
    fetch(`/api/cover?q=${encodeURIComponent(track.name + " " + track.artist)}`)
      .then((r) => r.json()).then((d) => { cache.set(track.track_id, d.cover || null); setSrc(d.cover || null); }).catch(() => {});
  };
  useEffect(() => { if (!src) lookup(); }, []);
  if (src) return <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" onError={() => { setSrc(null); lookup(); }} />;
  return <div className="w-full h-full flex items-center justify-center text-xl font-bold text-white" style={{ background: moodInfo(track.mood_tags).color }}>{track.name?.[0] || "♪"}</div>;
}
