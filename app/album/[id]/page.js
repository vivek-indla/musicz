"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PageFade from "@/components/PageFade";
import SongCard from "@/components/SongCard";
import SkeletonCard from "@/components/SkeletonCard";
import { usePlayer } from "@/components/PlayerProvider";
export default function AlbumPage() {
  const { id } = useParams();
  const p = usePlayer();
  const [data, setData] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    fetch(`/api/album?id=${id}`).then((r) => r.json()).then((d) => (d.error || !d.tracks?.length ? setErr(true) : setData(d))).catch(() => setErr(true));
  }, [id]);
  if (err) return <PageFade><p className="text-mute py-16 text-center">💿 Couldn't load this album. Try again in a moment.</p></PageFade>;
  if (!data) return <PageFade><div className="space-y-3">{[0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)}</div></PageFade>;
  const { album, tracks } = data;
  return (
    <PageFade>
      <div className="flex gap-4 items-end mb-6 flex-wrap">
        <div className="w-40 h-40 rounded-xl border-2 border-line overflow-hidden bg-soft shrink-0">{album?.cover && <img src={album.cover} alt="" className="w-full h-full object-cover" />}</div>
        <div className="min-w-0">
          <p className="text-xs text-mute uppercase font-bold">Album</p>
          <h1 className="text-3xl font-black">{album?.name}</h1>
          <p className="text-mute">{[album?.artist, album?.year, album?.genre, `${tracks.length} songs`].filter(Boolean).join(" · ")}</p>
          <button onClick={() => p.play(tracks[0], tracks, 0)} className="mt-3 bg-accent text-white rounded-xl px-5 py-2 border-2 border-line">Play album</button>
        </div>
      </div>
      <div className="space-y-3">{tracks.map((t, i) => <SongCard key={t.track_id} track={t} queue={tracks} index={i} smart={false} />)}</div>
    </PageFade>
  );
}
