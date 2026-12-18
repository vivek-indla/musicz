"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import PageFade from "@/components/PageFade";
import SearchBar from "@/components/SearchBar";
import SongCard from "@/components/SongCard";
import AlbumCard from "@/components/AlbumCard";
import SkeletonCard from "@/components/SkeletonCard";
import { supabase, getUser } from "@/lib/supabase";

const LANGS = ["All", "Telugu", "Hindi", "Tamil", "Kannada", "Malayalam", "Punjabi", "English"];

// Get only history entries from search/history source (not home screen plays)
function getSearchHistory(n = 20) {
  try {
    const h = JSON.parse(localStorage.getItem("musicz:history") || "[]");
    const seen = new Set();
    return h.filter((t) => (t.source === 'history' || t.source === undefined) && !seen.has(t.track_id) && seen.add(t.track_id)).slice(0, n);
  } catch { return []; }
}

export default function SearchPage() {
  const [res, setRes] = useState(null);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [lang, setLang] = useState("All");
  const [liked, setLiked] = useState({});
  const [likedTracks, setLikedTracks] = useState([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const reqId = useRef(0), qRef = useRef("");

  // Load recently played songs from history (only those from search source)
  const loadHistory = useCallback(() => {
    setRecentlyPlayed(getSearchHistory(20));
  }, []);

  useEffect(() => {
    loadHistory();
    // Listen for changes to history
    window.addEventListener('musicz:history-updated', loadHistory);
    return () => window.removeEventListener('musicz:history-updated', loadHistory);
  }, [loadHistory]);

  // Load liked tracks
  useEffect(() => {
    getUser().then(async (u) => {
      if (!u) return;
      try {
        const { data } = await supabase.from("liked_tracks").select("track_id, track_name, artist_name, youtube_id").limit(20);
        setLikedTracks((data || []).map((t) => ({ track_id: t.track_id, name: t.track_name, artist: t.artist_name, youtube_id: t.youtube_id || "" })));
      } catch {}
    });
  }, []);

  const run = async (q, l = lang) => {
    qRef.current = q;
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
    } catch { if (id === reqId.current) { setError(true); setRes(null); setAlbums([]); } }
    if (id === reqId.current) setLoading(false);
  };
  const pickLang = (l) => { setLang(l); run(qRef.current, l); };

  const handleSearchChange = (q) => {
    setSearchQuery(q);
    if (q) {
      run(q);
    }
  };

  const like = async (t) => {
    const u = await getUser();
    if (!u) return alert("Log in to like songs");
    if (liked[t.track_id]) await supabase.from("liked_tracks").delete().eq("track_id", t.track_id);
    else await supabase.from("liked_tracks").insert({ user_id: u.id, track_id: t.track_id, track_name: t.name, artist_name: t.artist, youtube_id: t.youtube_id || null });
    setLiked((l) => ({ ...l, [t.track_id]: !l[t.track_id] }));
  };

  return (
    <PageFade>
      <SearchBar onSearch={handleSearchChange} value={searchQuery} />
      {/* Recently played songs - shown when search is empty */}
      {!searchQuery && recentlyPlayed.length > 0 && (
        <div className="mt-3">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs text-mute">Recently Played</h3>
            <button
              onClick={() => {
                try { localStorage.removeItem("musicz:history"); } catch {}
                setRecentlyPlayed([]);
                window.dispatchEvent(new Event('musicz:history-updated'));
              }}
              className="text-xs text-accent hover:underline"
            >
              Clear history
            </button>
          </div>
          <div className="space-y-3">
            {recentlyPlayed.map((t, i) => (
              <SongCard key={t.track_id + i} track={t} queue={recentlyPlayed} index={i} liked={liked[t.track_id]} onLike={like} isHistory />
            ))}
          </div>
        </div>
      )}
      {/* Liked songs */}
      {likedTracks.length > 0 && searchQuery.length === 0 && (
        <div className="mt-6">
          <h3 className="text-xs text-mute mb-3">Liked Songs</h3>
          <div className="space-y-3">
            {likedTracks.slice(0, 5).map((t, i) => (
              <SongCard key={t.track_id + '-liked-' + i} track={t} queue={likedTracks} index={i} liked={liked[t.track_id]} onLike={like} />
            ))}
          </div>
        </div>
      )}
      {/* Language selector - only shown when search has text */}
      {searchQuery.length > 0 && (
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">{LANGS.map((l) => (
          <button key={l} onClick={() => pickLang(l)} className={`shrink-0 px-3 py-1 rounded-full text-sm border-2 border-line ${lang === l ? "bg-accent text-white" : "bg-card"}`}>{l}</button>))}</div>
      )}
      {searchQuery.length > 0 && <p className="text-xs text-mute mt-2">Tip: try a song plus a language, like "singari telugu", or a film name.</p>}
      <div className="mt-6">
        {!loading && albums.length > 0 && <><h2 className="font-bold mb-2">Albums and films</h2><div className="flex gap-3 overflow-x-auto pb-3 mb-4">{albums.map((a) => <AlbumCard key={a.album_id} album={a} />)}</div></>}
        <div className="space-y-3">
          {loading && Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          {!loading && res?.map((t, i) => <SongCard key={t.track_id} track={t} queue={res} index={i} liked={liked[t.track_id]} onLike={like} isSearchResult={true} smart={false} />)}
          {!loading && error && <p className="text-center text-mute py-16">⚠️ Search is busy right now. Wait a few seconds and try again.</p>}
          {!loading && !error && res && res.length === 0 && albums.length === 0 && <p className="text-center text-mute py-16">🎧 No results. Try another title, film or artist.</p>}
          {!loading && !error && !res && searchQuery.length === 0 && <p className="text-center text-mute py-16">🔎 Search for a song, film or artist to get started.</p>}
        </div>
      </div>
    </PageFade>
  );
}