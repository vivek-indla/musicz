"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import PageFade from "@/components/PageFade";
import Shelf from "@/components/Shelf";
import AlbumCard from "@/components/AlbumCard";
import SongCard from "@/components/SongCard";
import SkeletonCard from "@/components/SkeletonCard";
import { usePlayer } from "@/components/PlayerProvider";
function Inner() {
  const name = useSearchParams().get("name") || "";
  const p = usePlayer();
  const [d, setD] = useState(null);
  useEffect(() => { setD(null); fetch(`/api/artist?name=${encodeURIComponent(name)}`).then((r) => r.json()).then(setD).catch(() => setD({ songs: [], albums: [] })); }, [name]);
  return (
    <PageFade>
      <div className="glass p-6 mb-2" style={{ background: "#FFD66B", color: "#111" }}>
        <p className="text-xs font-bold tracking-widest">ARTIST RADIO</p>
        <h1 className="text-4xl font-black">{name}</h1>
        {d?.songs?.length > 0 && <button onClick={() => p.play(d.songs[0], d.songs, 0)} className="mt-3 bg-accent text-white rounded-xl px-5 py-2 border-2 border-line">Play</button>}
      </div>
      {d?.albums?.length > 0 && <Shelf title="Albums and films">{d.albums.map((a) => <AlbumCard key={a.album_id} album={a} />)}</Shelf>}
      <h2 className="text-xl md:text-2xl font-black mt-8 mb-3">Songs</h2>
      <div className="space-y-3">
        {!d && [0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)}
        {d?.songs?.map((t, i) => <SongCard key={t.track_id} track={t} queue={d.songs} index={i} smart={false} />)}
        {d && !d.songs?.length && <p className="text-mute py-10 text-center">🎤 No songs found for this artist.</p>}
      </div>
    </PageFade>
  );
}
export default function Page() { return <Suspense><Inner /></Suspense>; }
