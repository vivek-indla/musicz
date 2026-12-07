"use client";
import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { relatedLocal, dedupe } from "@/lib/moods";
import { recordPlay, tasteArtists } from "@/lib/taste";
import localSongs from "@/data/moods.json";

// Separate contexts so the 500ms clock does not re-render every song card
const SILENT = "data:audio/wav;base64,UklGRmQfAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUAfAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==";
const Ctx = createContext(null), ActCtx = createContext(null), IdCtx = createContext(null), TimeCtx = createContext(0);
export const usePlayer = () => useContext(Ctx);
export const useActions = () => useContext(ActCtx);
export const useCurrentId = () => useContext(IdCtx);
export const useTime = () => useContext(TimeCtx);

const inflight = new Map();
async function resolveId(track) {
  if (track.youtube_id) return { id: track.youtube_id, alts: [] };
  const ck = "yt2:" + (track.name + "|" + track.artist).toLowerCase();
  try { const c = JSON.parse(localStorage.getItem(ck) || "null"); if (c?.id) return c; } catch {}
  if (inflight.has(ck)) return inflight.get(ck);
  const pr = (async () => {
    const qs = new URLSearchParams({ title: track.name, artist: track.artist || "", dur: Math.round((track.duration || 0) / 1000) });
    const j = await (await fetch("/api/youtube-search?" + qs)).json();
    const out = { id: j.videoId || null, alts: j.alts || [], error: j.error };
    if (out.id) { try { localStorage.setItem(ck, JSON.stringify({ id: out.id, alts: out.alts })); } catch {} }
    return out;
  })().finally(() => inflight.delete(ck));
  inflight.set(ck, pr);
  return pr;
}

export default function PlayerProvider({ children }) {
  const yt = useRef(null), ready = useRef(false), pending = useRef(null), favsRef = useRef(null), wrapRef = useRef(null), tokRef = useRef(0), altsRef = useRef([]), silentRef = useRef(null), sleepRef = useRef({ t: null, f: null });
  const [s, setS] = useState({ currentTrack: null, isPlaying: false, duration: 0, volume: 80, queue: [], queueIndex: 0, arc: false, queueLoading: false, notice: "", finished: 0, sleep: null });
  const [time, setTime] = useState(0);
  const [toast, setToast] = useState(""); const toastT = useRef(null);
  const upd = (p) => setS((o) => ({ ...o, ...p }));
  const stateRef = useRef(s); stateRef.current = s;

  const load = useCallback(async (track, queue, idx, arc = false) => {
    const tok = ++tokRef.current; // newest click wins
    setS((o) => ({ ...o, currentTrack: track, queue, queueIndex: idx, arc, notice: "", finished: 0 })); setTime(0);
    let r = { id: null };
    try { r = await resolveId(track); } catch {}
    if (tokRef.current !== tok) return; // user already picked another song
    if (r.error === "quotaExceeded") { upd({ isPlaying: false, notice: "Daily YouTube search limit reached. Songs you've played before still work. Try again tomorrow." }); return; }
    if (!r.id) { if (idx + 1 < queue.length) return load(queue[idx + 1], queue, idx + 1, arc); return upd({ isPlaying: false }); }
    altsRef.current = [...(r.alts || [])];
    if (ready.current && typeof yt.current?.loadVideoById === "function") { yt.current.loadVideoById(r.id); yt.current.setVolume?.(stateRef.current.volume); } else pending.current = r.id;
    recordPlay(track);
    queue.slice(idx + 1, idx + 3).forEach((t) => resolveId(t).catch(() => {})); // warm up the next songs so changes are instant
  }, []);

  const getFavs = async () => {
    if (favsRef.current) return favsRef.current;
    try { const { data } = await supabase.from("user_favourites").select("artist_name"); favsRef.current = (data || []).map((d) => d.artist_name); } catch { favsRef.current = []; }
    return favsRef.current;
  };
  const playSmart = async (track) => {
    const base = await getFavs();
    const favs = [...new Set([...base, ...tasteArtists(3)])].slice(0, 3);
    const local = relatedLocal(track, favs, localSongs);
    load(track, [track, ...local], 0, false);
    upd({ queueLoading: true });
    try {
      const qs = new URLSearchParams({ artist: track.artist || "", release: track.release_id || "", album_id: track.album_id || "", favs: favs.join("|") });
      const d = await (await fetch(`/api/related?${qs}`)).json();
      if (stateRef.current.currentTrack?.track_id === track.track_id) setS((o) => ({ ...o, queue: [track, ...o.queue.filter((t) => t.userQueued), ...dedupe([...(d.tracks || []), ...local].filter((t) => t.track_id !== track.track_id))] }));
    } catch {}
    if (stateRef.current.currentTrack?.track_id === track.track_id) upd({ queueLoading: false });
  };
  const setQueue = (queue, arc) => upd(arc === undefined ? { queue } : { queue, arc });
  const play = (track, queue = [track], idx = 0, arc = false) => load(track, queue, idx, arc);
  const jump = (i) => { const { queue, arc } = stateRef.current; if (queue[i]) load(queue[i], queue, i, arc); };
  const next = () => jump(stateRef.current.queueIndex + 1);
  const prev = () => { const { queueIndex } = stateRef.current; if (queueIndex > 0) jump(queueIndex - 1); };
  const toggle = () => { const pl = yt.current; if (!ready.current || typeof pl?.playVideo !== "function") return; stateRef.current.isPlaying ? pl.pauseVideo() : pl.playVideo(); };
  const seek = (t) => { yt.current?.seekTo?.(t, true); setTime(t); };
  const setVolume = (v) => { yt.current?.setVolume?.(v); upd({ volume: v }); };
  // Sleep timer: minutes, or "track" = stop when the current song ends
  const stopSleep = () => { clearTimeout(sleepRef.current.t); clearInterval(sleepRef.current.f); };
  const fireSleep = () => {
    const pl = yt.current, start = stateRef.current.volume;
    const finish = () => { pl?.pauseVideo?.(); pl?.setVolume?.(start); upd({ isPlaying: false, sleep: null }); };
    if (!pl || document.hidden) return finish();
    let step = 0; // fade the volume out over 8 seconds, then pause
    sleepRef.current.f = setInterval(() => { step++; pl.setVolume?.(Math.max(0, Math.round(start * (1 - step / 16)))); if (step >= 16) { clearInterval(sleepRef.current.f); finish(); } }, 500);
  };
  const setSleep = (opt) => {
    stopSleep();
    if (!opt) return upd({ sleep: null });
    if (opt === "track") return upd({ sleep: { mode: "track" } });
    const ms = Math.min(480, Math.max(1, Number(opt))) * 60000;
    upd({ sleep: { mode: "time", endsAt: Date.now() + ms } });
    sleepRef.current.t = setTimeout(fireSleep, ms);
  };

  const notify = (m) => { setToast(m); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToast(""), 2200); };
  // "Play next" goes right after the current song; "Add to queue" goes after songs you already queued, before the automatic ones
  const playNext = (track) => {
    if (!stateRef.current.currentTrack) { play(track); return; }
    setS((o) => { const i = o.queueIndex, item = { ...track, reason: "Play next", userQueued: true }; return { ...o, queue: [...o.queue.slice(0, i + 1), item, ...o.queue.slice(i + 1)] }; });
    notify("Playing next");
  };
  const addToQueue = (track) => {
    if (!stateRef.current.currentTrack) { play(track); return; }
    setS((o) => { let j = o.queueIndex + 1; while (j < o.queue.length && o.queue[j].userQueued) j++; const item = { ...track, reason: "Added by you", userQueued: true }; return { ...o, queue: [...o.queue.slice(0, j), item, ...o.queue.slice(j)] }; });
    notify("Added to queue");
  };

  useEffect(() => {
    let cancelled = false, player = null;
    const resetFavs = () => { favsRef.current = null; };
    window.addEventListener("favs-changed", resetFavs);
    const { data: sub } = supabase.auth.onAuthStateChange(resetFavs);
    const atEnd = () => { const q = stateRef.current; if (q.sleep?.mode === "track") { upd({ isPlaying: false, sleep: null }); return; } if (q.queueIndex + 1 >= q.queue.length) upd({ isPlaying: false, finished: Date.now() }); else next(); };
    const create = () => {
      if (cancelled || !wrapRef.current) return;
      wrapRef.current.innerHTML = "";
      const el = document.createElement("div"); wrapRef.current.appendChild(el);
      player = new window.YT.Player(el, { height: "1", width: "1", playerVars: { playsinline: 1, rel: 0 }, events: {
        onReady: () => { if (cancelled) return; yt.current = player; ready.current = true;
          if (pending.current) { player.loadVideoById(pending.current); player.setVolume?.(stateRef.current.volume); pending.current = null; } },
        onError: () => { // try a backup video first; only skip when none works
          const alt = altsRef.current.shift();
          if (alt && player?.loadVideoById) { player.loadVideoById(alt); return; }
          notify(`Couldn't play "${stateRef.current.currentTrack?.name || "this song"}". Skipping.`); atEnd();
        },
        onStateChange: (e) => { if (cancelled) return; const S = window.YT.PlayerState;
          if (e.data === S.PLAYING) upd({ isPlaying: true, duration: player.getDuration() });
          else if (e.data === S.PAUSED) upd({ isPlaying: false });
          else if (e.data === S.ENDED) atEnd(); } } });
    };
    if (window.YT?.Player) create();
    else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev && prev(); create(); };
      if (!document.getElementById("yt-iframe-api")) { const t = document.createElement("script"); t.id = "yt-iframe-api"; t.src = "https://www.youtube.com/iframe_api"; document.body.appendChild(t); }
    }
    const iv = setInterval(() => { const pl = yt.current; if (ready.current && stateRef.current.isPlaying && typeof pl?.getCurrentTime === "function") {
      const t = pl.getCurrentTime(); setTime(t);
      const d = pl.getDuration?.() || 0;
      if (d > 0 && "mediaSession" in navigator) { try { navigator.mediaSession.setPositionState({ duration: d, position: Math.min(t, d), playbackRate: 1 }); } catch {} }
    } }, 500);
    return () => { clearTimeout(sleepRef.current.t); clearInterval(sleepRef.current.f); cancelled = true; ready.current = false; yt.current = null; clearInterval(iv); try { player?.destroy?.(); } catch {}
      window.removeEventListener("favs-changed", resetFavs); sub?.subscription?.unsubscribe(); };
  }, []);

  // Lock-screen / notification controls (Media Session). A silent audio loop keeps the page's media session alive.
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession, names = ["play", "pause", "previoustrack", "nexttrack", "seekto", "seekbackward", "seekforward"];
    const set = (n, f) => { try { ms.setActionHandler(n, f); } catch {} };
    const cur = () => yt.current?.getCurrentTime?.() || 0;
    set("play", () => yt.current?.playVideo?.());
    set("pause", () => yt.current?.pauseVideo?.());
    set("previoustrack", () => prev());
    set("nexttrack", () => next());
    set("seekto", (d) => { if (d?.seekTime != null) seek(d.seekTime); });
    set("seekbackward", (d) => seek(Math.max(0, cur() - (d?.seekOffset || 10))));
    set("seekforward", (d) => seek(cur() + (d?.seekOffset || 10)));
    return () => names.forEach((n) => set(n, null));
  }, []);
  const curTrack = s.currentTrack;
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    if (!curTrack) { navigator.mediaSession.metadata = null; return; }
    try { navigator.mediaSession.metadata = new MediaMetadata({ title: curTrack.name, artist: curTrack.artist, album: curTrack.album || "MusicZ", artwork: curTrack.cover ? [{ src: curTrack.cover, sizes: "300x300", type: "image/jpeg" }] : [] }); } catch {}
  }, [curTrack?.track_id]);
  useEffect(() => {
    if (typeof navigator === "undefined") return;
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = s.isPlaying ? "playing" : "paused";
    if (!silentRef.current) { const a = new Audio(SILENT); a.loop = true; silentRef.current = a; }
    if (s.isPlaying) silentRef.current.play().catch(() => {}); else silentRef.current.pause();
  }, [s.isPlaying]);

  const actions = useMemo(() => ({ play, playSmart, jump, next, prev, toggle, seek, setVolume, setQueue, setSleep, playNext, addToQueue, notify }), []);
  const value = useMemo(() => ({ ...s, ...actions }), [s]);
  return (
    <ActCtx.Provider value={actions}><IdCtx.Provider value={s.currentTrack?.track_id || null}><TimeCtx.Provider value={time}><Ctx.Provider value={value}>
      {children}
      <div ref={wrapRef} style={{ position: "fixed", width: 1, height: 1, opacity: 0, top: -9999 }} aria-hidden="true" />
      {toast && <div role="status" className="fixed left-1/2 -translate-x-1/2 bottom-40 md:bottom-28 z-[80] bg-fg text-bg px-4 py-2 rounded-full text-sm font-medium border-2 border-line">{toast}</div>}
    </Ctx.Provider></TimeCtx.Provider></IdCtx.Provider></ActCtx.Provider>
  );
}
