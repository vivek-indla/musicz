"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import PageFade from "@/components/PageFade";
import SongCard from "@/components/SongCard";
import SkeletonCard from "@/components/SkeletonCard";
import { usePlayer } from "@/components/PlayerProvider";
import { supabase, getUser } from "@/lib/supabase";
export default function PlaylistPage() {
  const { id } = useParams(), r = useRouter(), p = usePlayer();
  const [pl, setPl] = useState(null), [tracks, setTracks] = useState(null);
  const load = async () => {
    const { data } = await supabase.from("playlist_tracks").select("*").eq("playlist_id", id).order("position").order("id");
    setTracks((data || []).map((t) => ({ rowId: t.id, track_id: t.track_id, name: t.track_name, artist: t.artist_name, youtube_id: t.youtube_id || "", duration: 0 })));
  };
  useEffect(() => {
    getUser().then(async (u) => {
      if (!u) return r.push("/login");
      const { data } = await supabase.from("playlists").select("id,name").eq("id", id).maybeSingle();
      setPl(data || false); if (data) load();
    });
  }, [id]);
  const remove = async (rowId) => { await supabase.from("playlist_tracks").delete().eq("id", rowId); load(); };
  if (pl === false) return <PageFade><p className="text-mute py-16 text-center">Playlist not found. <Link href="/library" className="underline">Back to library</Link></p></PageFade>;
  return (
    <PageFade>
      <p className="text-xs text-mute uppercase font-bold">Playlist</p>
      <h1 className="text-3xl font-black mb-3">{pl?.name || "…"}</h1>
      {tracks?.length > 0 && <button onClick={() => p.play(tracks[0], tracks, 0)} className="mb-5 bg-accent text-white rounded-xl px-5 py-2 border-2 border-line">Play</button>}
      <div className="space-y-3">
        {tracks === null && [0, 1, 2].map((i) => <SkeletonCard key={i} />)}
        {tracks?.map((t, i) => (
          <div key={t.rowId} className="flex gap-2 items-center"><div className="flex-1 min-w-0"><SongCard track={t} queue={tracks} index={i} smart={false} /></div><button onClick={() => remove(t.rowId)} aria-label={`Remove ${t.name}`} className="w-9 h-9 rounded-full border-2 border-line bg-card shrink-0">✕</button></div>
        ))}
        {tracks?.length === 0 && <p className="text-mute py-10 text-center">🎶 Empty for now. Use the ⋯ menu on any song and choose "Add to playlist".</p>}
      </div>
    </PageFade>
  );
}
