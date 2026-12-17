"use client";
import { useRef, useState, useEffect } from "react";
import PageFade from "@/components/PageFade";
import SearchBar from "@/components/SearchBar";
import SongCard from "@/components/SongCard";
import AlbumCard from "@/components/AlbumCard";
import SkeletonCard from "@/components/SkeletonCard";
import { supabase, getUser } from "@/lib/supabase";

const LANGS = ["All", "Telugu", "Hindi", "Tamil", "Kannada", "Malayalam", "Punjabi", "English"];
const LS_RECENT = "musicz:recentSearches";
const MAX_RECENT = 10;

export default function SearchPage() {
  const [res, setRes] = useState(null);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [lang, setLang] = useState("All");
  const [liked, setLiked] = useState({});
  const [likedTracks, setLikedTracks] = useState([]);
  const [recent, setRecent] = useState([]);
  const reqId = useRef(0), qRef = useRef("");

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_RECENT) || "[]");
      setRecent(saved);
    } catch {}
  }, []);

  // Load liked tracks (as proxy for recently played)
  useEffect(() => {
    getUser().then(async (u) => {
      if (!u) return;
      try {
        const { data } = await supabase.from("liked_tracks").select("track_name, artist_name").limit(20);
        setLikedTracks((data || []).map((t) => ({ name: t.track_name, artist: t.artist_name })));
      } catch {}
    });
  }, []);

  // Save search query to recent searches
  const saveSearch = (q) => {
    if (!q) return;
    try {
      const newRecent = [q, ...recent.filter(s => s !== q)].slice(0, MAX_RECENT);
      localStorage.setItem(LS_RECENT, JSON.stringify(newRecent));
      setRecent(newRecent);
    } catch {}
  };

  const run = async (q, l = lang) => {
    qRef.current = q;
    saveSearch(q);
    const id = ++reqId.current;
    setError(false);
    if (!q) { setRes(null); setAlbums([]); setLoading(false); return; }
    setLoading(true);
    try {
      const r = await fetch(`/api/search?q=${encodeURIComponent(q)}${l !== "All" ? `&lang=${l.toLowerCase()}` : ""}`);
      const d = await r.json();
      if (id !== reqId.current) return;
      if (!r.ok || d.error) { setError(true); setRes(null); setAlbums([]); }
      else { setRes(d.results || []); setAlbums(d.albums || []); }
    } catch { if (id === reqId.current) { setError(true); setRes(null); } }
    if (id === reqId.current) setLoading(false);
  };
  const pickLang = (l) => { setLang(l); run(qRef.current, l); };

  const like = async (t) => {
    const u = await getUser();
    if (!u) return alert("Log in to like songs");
    if (liked[t.track_id]) await supabase.from("liked_tracks").delete().eq("track_id", t.track_id);
    else await supabase.from("liked_tracks").insert({ user_id: u.id, track_id: t.track_id, track_name: t.name, artist_name: t.artist, youtube_id: t.youtube_id || null });
    setLiked((l) => ({ ...l, [t.track_id]: !l[t.track_id] }));
  };

  return (
    <PageFade>
      <SearchBar onSearch={(q) => run(q)} />
      {/* Recent searches and recently played songs */}
      {(recent.length > 0 || likedTracks.length > 0) && (
        <div className="mt-3">
          <h3 className="text-xs text-mute mb-2">Recent</h3>
          {recent.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {recent.slice(0, 5).map((s, i) => (
                <button
                  key={i}
                  onClick={() => run(s)}
                  className="px-3 py-1 rounded-full text-xs border-2 border-line bg-card hover:bg-fg"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          {likedTracks.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {likedTracks.slice(0, 5).map((t, i) => (
                <button
                  key={i}
                  onClick={() => run(t.name)}
                  className="px-3 py-1 rounded-full text-xs border-2 border-line bg-card hover:bg-fg"
                >
                  {t.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="flex gap-2 mt-3 overflow-x-auto pb-1">{LANGS.map((l) => (
        <button key={l} onClick={() => pickLang(l)} className={`shrink-0 px-3 py-1 rounded-full text-sm border-2 border-line ${lang === l ? "bg-accent text-white" : "bg-card"}`}>{l}</button>))}</div>
      <p className="text-xs text-mute mt-2">Tip: try a song plus a language, like "singari telugu", or a film name.</p>
      <div className="mt-6">
        {!loading && albums.length > 0 && <><h2 className="font-bold mb-2">Albums and films</h2><div className="flex gap-3 overflow-x-auto pb-3 mb-4">{albums.map((a) => <AlbumCard key={a.album_id} album={a} />)}</div></>}
        <div className="space-y-3">
          {loading && Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          {!loading && res?.map((t, i) => <SongCard key={t.track_id} track={t} queue={res} index={i} liked={liked[t.track_id]} onLike={like} />)}
          {!loading && error && <p className="text-center text-mute py-16">⚠️ Search is busy right now. Wait a few seconds and try again.</p>}
          {!loading && !error && res && res.length === 0 && albums.length === 0 && <p className="text-center text-mute py-16">🎧 No results. Try another title, film or artist.</p>}
          {!loading && !error && !res && <p className="text-center text-mute py-16">🔎 Search for a song, film or artist to get started.</p>}
        </div>
      </div>
    </PageFade>
  );
}
