"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import PageFade from "@/components/PageFade";
import Shelf from "@/components/Shelf";
import TrackTile from "@/components/TrackTile";
import AlbumCard from "@/components/AlbumCard";
import ArtistTile from "@/components/ArtistTile";
import { supabase, getUser } from "@/lib/supabase";
import { recent, tasteArtists, tasteAlbumIds } from "@/lib/taste";
import localSongs from "@/data/moods.json";

const Skel = () => <>{Array.from({ length: 6 }).map((_, i) => <div key={i} className="w-40 sm:w-44 shrink-0"><div className="skeleton aspect-square" /><div className="skeleton h-3 mt-2 w-3/4" /></div>)}</>;

// Format language string for display
function formatLanguage(lang) {
  if (!lang) return "";
  const parts = lang.split(",").map(l => l.trim());
  return parts.join(" / ");
}

// Format time ago
function timeAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffHours = Math.floor((now - date) / (1000 * 60 * 60));
  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return "This week";
}

export default function Home() {
  const [user, setUser] = useState(undefined);
  const [data, setData] = useState(null);
  const [rec, setRec] = useState([]);

  useEffect(() => {
    (async () => {
      const u = await getUser(); setUser(u);
      let favs = [];
      if (u) { const { data } = await supabase.from("user_favourites").select("artist_name").order("added_at"); favs = (data || []).map((d) => d.artist_name); }
      setRec(recent(12));

      // Get user's language preferences for filtering trending
      let userLangs = [];
      if (u) {
        try {
          const { data: history } = await supabase.from("mood_history").select("language").eq("user_id", u.id).order("played_at", { ascending: false }).limit(10);
          const langCounts = {};
          history?.forEach((h) => {
            if (h.language) {
              h.language.split(",").forEach((l) => {
                l = l.trim().toLowerCase();
                if (l) langCounts[l] = (langCounts[l] || 0) + 1;
              });
            }
          });
          userLangs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([l]) => l);
        } catch {}
      }

      const qs = new URLSearchParams({ favs: favs.join("|"), taste: tasteArtists(3).join("|"), albums: tasteAlbumIds(1).join("|"), langs: userLangs.join("|") });
      try { setData(await (await fetch("/api/home?" + qs)).json()); }
      catch { setData({ trending: [], albums: [], radio: [], forYou: [], fromAlbum: null, moodSwings: [], moodSwingsSongs: [] }); }
    })();
  }, []);

  const trending = data?.trending?.length ? data.trending : data ? localSongs.slice(0, 12) : [];

  return (
    <PageFade>
      {user === null && (
        <div className="glass p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-medium">Join MusicZ, pick your favourite artists, and get songs tuned to you.</p>
          <Link href="/login" className="bg-accent text-white rounded-xl px-4 py-2 border-2 border-line">Sign up</Link>
        </div>
      )}
      {rec.length > 0 && <Shelf title="Jump back in">{rec.map((t) => <TrackTile key={t.track_id} track={t} />)}</Shelf>}

      {/* Your Mood Swings - songs from the moods you've selected (second row) */}
      {data?.moodSwingsSongs?.length > 0 && (
        <Shelf title="Your Mood Swings">
          {data.moodSwingsSongs.map((t, i) => (
            <div key={`${t.track_id}-${i}`} className="flex flex-col">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-mute">{t.mood_label}</span>
                {t.language && <span className="text-xs bg-card px-2 py-0.5 rounded-full">{formatLanguage(t.language)}</span>}
              </div>
              <TrackTile track={t} />
            </div>
          ))}
        </Shelf>
      )}

      {data?.forYou?.map((row) => <Shelf key={row.artist} title={`Because you like ${row.artist}`}>{row.tracks.map((t) => <TrackTile key={t.track_id} track={t} />)}</Shelf>)}
      {data?.fromAlbum && <Shelf title={`From ${data.fromAlbum.album?.name || "your last movie"}`}>{data.fromAlbum.tracks.map((t) => <TrackTile key={t.track_id} track={t} />)}</Shelf>}

      <Shelf title="Trending today">{data ? trending.map((t) => <TrackTile key={t.track_id} track={t} />) : <Skel />}</Shelf>
      <Shelf title="Popular albums and singles">{data ? data.albums?.map((a) => <AlbumCard key={a.album_id} album={a} />) : <Skel />}</Shelf>
      <Shelf title="Popular radio">{data ? data.radio?.map((r, i) => <ArtistTile key={r.name} name={r.name} withNames={r.with} index={i} />) : <Skel />}</Shelf>
    </PageFade>
  );
}