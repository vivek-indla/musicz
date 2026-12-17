"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useActions } from "./PlayerProvider";
import { supabase, getUser } from "@/lib/supabase";
const Dots = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>;
const item = "block w-full text-left px-3 py-2 rounded-lg hover:bg-soft text-sm";
export default function SongMenu({ track, className = "", isHistory = false, onRemove = null }) {
  const a = useActions(), router = useRouter();
  const btn = useRef(null), box = useRef(null);
  const [pos, setPos] = useState(null), [view, setView] = useState("main"), [pls, setPls] = useState(null);
  const close = () => { setPos(null); setView("main"); setPls(null); };
  const toggle = (e) => {
    e.stopPropagation();
    if (pos) return close();
    const r = btn.current.getBoundingClientRect(), w = 208, h = 240;
    setPos({ left: Math.min(Math.max(8, r.right - w), window.innerWidth - w - 8), top: r.bottom + h > window.innerHeight ? Math.max(8, r.top - h) : r.bottom + 4 });
  };
  useEffect(() => {
    if (!pos) return;
    const out = (e) => { if (!box.current?.contains(e.target) && !btn.current?.contains(e.target)) close(); };
    const k = (e) => e.key === "Escape" && close();
    const sc = (e) => { if (!box.current?.contains(e.target)) close(); };
    document.addEventListener("mousedown", out); document.addEventListener("touchstart", out);
    window.addEventListener("keydown", k); window.addEventListener("scroll", sc, true); window.addEventListener("resize", close);
    return () => { document.removeEventListener("mousedown", out); document.removeEventListener("touchstart", out); window.removeEventListener("keydown", k); window.removeEventListener("scroll", sc, true); window.removeEventListener("resize", close); };
  }, [pos]);
  const showPlaylists = async () => {
    setView("playlists");
    const u = await getUser();
    if (!u) return setPls("login");
    const { data } = await supabase.from("playlists").select("id,name").order("created_at");
    setPls(data || []);
  };
  const addTo = async (pl) => {
    const { error } = await supabase.from("playlist_tracks").insert({ playlist_id: pl.id, track_id: track.track_id, track_name: track.name, artist_name: track.artist, youtube_id: track.youtube_id || null, position: Math.floor(Date.now() / 1000) });
    a.notify(error ? "Couldn't add to playlist" : `Added to ${pl.name}`); close();
  };
  const go = (href) => { close(); router.push(href); };
  const artist = (track.artist || "").split(/,|&/)[0].trim();
  return (
    <>
      <button ref={btn} onClick={toggle} aria-label={`More options for ${track.name}`} aria-haspopup="menu" aria-expanded={!!pos} className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${className}`}><Dots /></button>
      {pos && createPortal(
        <div ref={box} role="menu" style={{ position: "fixed", top: pos.top, left: pos.left, width: 208 }} className="z-[75] bg-card text-fg border-2 border-line rounded-xl p-1 shadow-[4px_4px_0_rgb(var(--line))]">
          {view === "main" ? (
            <>
              <button role="menuitem" className={item} onClick={() => { a.playNext(track); close(); }}>▶ Play next</button>
              <button role="menuitem" className={item} onClick={() => { a.addToQueue(track); close(); }}>＋ Add to queue</button>
              <button role="menuitem" className={item} onClick={showPlaylists}>♫ Add to playlist</button>
              {track.album_id && <button role="menuitem" className={item} onClick={() => go(`/album/${track.album_id}`)}>💿 Go to album</button>}
              {artist && <button role="menuitem" className={item} onClick={() => go(`/artist?name=${encodeURIComponent(artist)}`)}>🎤 Go to artist</button>}
              {isHistory && onRemove && (
                <button role="menuitem" className={item} onClick={() => { onRemove(track.track_id); close(); }}>🗑 Remove from history</button>
              )}
            </>
          ) : (
            <div className="max-h-56 overflow-y-auto">
              <button className={`${item} font-bold`} onClick={() => setView("main")}>← Back</button>
              {pls === null && <p className="px-3 py-2 text-sm text-mute">Loading…</p>}
              {pls === "login" && <button className={item} onClick={() => go("/login")}>Log in to use playlists</button>}
              {Array.isArray(pls) && !pls.length && <button className={item} onClick={() => go("/library")}>No playlists yet. Create one in your library.</button>}
              {Array.isArray(pls) && pls.map((pl) => <button key={pl.id} role="menuitem" className={item} onClick={() => addTo(pl)}>{pl.name}</button>)}
            </div>
          )}
        </div>, document.body)}
    </>
  );
}
