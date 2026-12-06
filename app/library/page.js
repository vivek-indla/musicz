"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import PageFade from "@/components/PageFade";
import Shelf from "@/components/Shelf";
import TrackTile from "@/components/TrackTile";
import AlbumCard from "@/components/AlbumCard";
import SongCard from "@/components/SongCard";
import PlaylistCard from "@/components/PlaylistCard";
import SkeletonCard from "@/components/SkeletonCard";
import { supabase, getUser } from "@/lib/supabase";
import { recent, recentAlbums } from "@/lib/taste";

export default function Library() {
  const [user, setUser] = useState(undefined);
  const [liked, setLiked] = useState(null), [pls, setPls] = useState([]), [name, setName] = useState("");
  const [rec, setRec] = useState([]), [albums, setAlbums] = useState([]);
  const load = async () => {
    const { data: l } = await supabase.from("liked_tracks").select("*").order("added_at", { ascending: false });
    setLiked((l || []).map((t) => ({ track_id: t.track_id, name: t.track_name, artist: t.artist_name, youtube_id: t.youtube_id || "", duration: 0 })));
    const { data: p } = await supabase.from("playlists").select("id,name,playlist_tracks(count)"); setPls(p || []);
  };
  useEffect(() => {
    setRec(recent(12)); setAlbums(recentAlbums(12));
    getUser().then((u) => { setUser(u); if (u) load(); });
  }, []);
  const create = async () => { if (!name.trim()) return; await supabase.from("playlists").insert({ user_id: user.id, name: name.trim() }); setName(""); load(); };
  const del = async (id) => { await supabase.from("playlists").delete().eq("id", id); load(); };

  if (user === undefined) return <PageFade><div className="space-y-3">{[0, 1, 2].map((i) => <SkeletonCard key={i} />)}</div></PageFade>;
  return (
    <PageFade>
      <h1 className="text-3xl font-black mb-4">Your library</h1>
      {!user && (
        <div className="glass p-6 text-center">
          <p className="text-lg font-bold">Log in to see your albums, liked songs and playlists</p>
          <p className="text-mute text-sm mt-1">Save songs with the heart and build playlists that follow you everywhere.</p>
          <Link href="/login" className="inline-block mt-4 bg-accent text-white rounded-xl px-5 py-2 border-2 border-line">Log in or sign up</Link>
        </div>
      )}
      {user && (
        <>
          <h2 className="text-xl font-black mb-3">Liked songs</h2>
          <div className="grid gap-3 md:grid-cols-2">{liked === null && [0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)}{liked?.map((t, i) => <SongCard key={t.track_id} track={t} queue={liked} index={i} />)}</div>
          {liked?.length === 0 && <p className="text-mute py-4">💜 Tap the heart on any song to save it here.</p>}
          <h2 className="text-xl font-black mt-10 mb-3">Playlists</h2>
          <div className="flex gap-2 mb-4"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="New playlist name" className="flex-1 rounded-xl bg-card p-3 border-2 border-line" /><button onClick={create} className="bg-accent text-white rounded-xl px-4 border-2 border-line">Create</button></div>
          <div className="grid gap-3 md:grid-cols-2">{pls.map((p) => <PlaylistCard key={p.id} id={p.id} name={p.name} count={p.playlist_tracks?.[0]?.count || 0} onDelete={() => del(p.id)} />)}</div>
        </>
      )}
      {albums.length > 0 && <Shelf title="Albums you've played">{albums.map((a) => <AlbumCard key={a.album_id} album={a} />)}</Shelf>}
      {rec.length > 0 && <Shelf title="Recently played">{rec.map((t) => <TrackTile key={t.track_id} track={t} />)}</Shelf>}
      {!user && !rec.length && <p className="text-mute text-center py-10">🎧 Play a few songs and they'll show up here.</p>}
    </PageFade>
  );
}
