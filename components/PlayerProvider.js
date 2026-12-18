"use client";
import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { relatedLocal, dedupe } from "@/lib/moods";
import { recordPlay, removeFromHistory, tasteArtists } from "@/lib/taste";
import localSongs from "@/data/moods.json";

// Separate contexts so the 500ms clock does not re-render every song card
const SILENT = "data:audio/wav;base64,UklGRmQfAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUAfAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAg";
const Ctx = createContext(null), ActCtx = createContext(null), IdCtx = createContext(null), TimeCtx = createContext(0);
export const usePlayer = () => useContext(Ctx);
export const useActions = () => useContext(ActCtx);
export const useCurrentId = () => useContext(IdCtx);
export const useTime = () => useContext(TimeCtx);

const nrm = (x) => (x || "").toLowerCase().normalize("NFKD").replace(/[\̀-ͯ]/g, "").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();

// Infer language from genre field (iTunes genre contains language info for Indian films)
function inferLang(genre) {
  const g = (genre || "").toLowerCase();
  if (g.includes("telugu") || g.includes("tollywood") || g.includes("tgt")) return "telugu";
  if (g.includes("tamil") || g.includes("tamilnadu")) return "tamil";
  if (g.includes("malayalam") || g.includes("kollywood") || g.includes("mallu")) return "malayalam";
  if (g.includes("kannada") || g.includes("kannadiga")) return "kannada";
  if (g.includes("punjabi") || g.includes("punjabi songs")) return "punjabi";
  if (g.includes("hindi") || g.includes("bollywood") || g.includes("indian pop")) return "hindi";
  if (g.includes("bengali") || g.includes("bangla")) return "bengali";
  if (g.includes("marathi")) return "marathi";
  if (g.includes("gujarati")) return "gujarati";
  if (g.includes("bhojpuri")) return "bhojpuri";
  return "english"; // default
}

// Language keywords in video titles that indicate a specific language
const LANG_KEYWORDS = {
  telugu: ["telugu", "tollywood", "tgt", "trailer", "teaser", "sillu", "movie", "soundtrack"],
  tamil: ["tamil", "tamilnadu", "tollywood", "sj", "select", "audio", "song", "single"],
  malayalam: ["malayalam", "kollywood", "mollywood", "movie", "soundtrack", "audio"],
  kannada: ["kannada", "kannadiga", "kollywood", "movie", "audio", "song"],
  punjabi: ["punjabi", "punjabi song", "pd", "movie", "audio", "lyrics"],
  hindi: ["hindi", "bollywood", "bol", "bhindi", "bhojpuri", "movie", "audio"],
  english: ["official video", "lyrics", "music video", "song", "single"]
};

// Check if video title contains language-specific keywords
function hasLanguageKeyword(videoTitle, lang) {
  if (!lang || lang === "english") return true; // Skip check for English or no language specified
  const keywords = LANG_KEYWORDS[lang] || [];
  const v = videoTitle.toLowerCase();
  return keywords.some(kw => v.includes(kw));
}

// does the video that actually loaded look like this song?
function titleMatches(videoTitle, songName, expectedLang) {
  const v = nrm(videoTitle), words = new Set(v.split(" "));
  const t = nrm((songName || "").replace(/\(.*?\)|\[.*?\]/g, " ").replace(/\s[-–—]\s.*$/, " ")).split(" ").filter((w) => w.length > 1);
  if (!t.length) return true;
  const titleMatch = t.filter((w) => words.has(w) || (w.length >= 5 && v.includes(w))).length / t.length >= 0.5;

  // Also verify language matches if expected language is known
  if (expectedLang && titleMatch) {
    return hasLanguageKeyword(videoTitle, expectedLang);
  }

  return titleMatch;
}
// Turn a lookup failure into a message that says what is really wrong
function youtubeProblem(e) {
  if (!e || e === "nomatch") return "";
  if (e === "no_key") return "YouTube key is not set on the server. The app uses free search proxies, but adding YOUTUBE_API_KEY may improve search results.";
  if (["quotaExceeded", "dailyLimitExceeded", "rateLimitExceeded"].includes(e)) return "YouTube quota limit reached. The app will use free search proxies. Songs you've played before still work offline.";
  if (e === "network") return "Couldn't reach YouTube. Check your connection and try again.";
  if (e === "network_error") return "Network issue - YouTube search temporarily unavailable. Try again.";
  if (e === "api_error") return "YouTube API error. Try again in a moment.";
  if (e === "proxy_error") return "YouTube search proxy is currently unavailable. Try again later.";
  return `YouTube search failed (${e}). Check /api/health on your site for details.`;
}
const inflight = new Map();
async function resolveId(track) {
  if (track.youtube_id) return { id: track.youtube_id, alts: [] };
  // Infer language from genre if not explicitly set, and include album context to avoid language mismatches
  const lang = (track.lang || inferLang(track.genre) || "").toLowerCase();
  const albumCtx = (track.album || track.album_name || "").toLowerCase();
  const ck = "yt2:" + (track.name + "|" + track.artist + "|" + albumCtx + "|" + lang).toLowerCase();
  try { const c = JSON.parse(localStorage.getItem(ck) || "null"); if (c?.id) return c; } catch {}
  // Return cached inflight promise to prevent race conditions
  if (inflight.has(ck)) return inflight.get(ck);
  const pr = (async () => {
    const qs = new URLSearchParams({
      title: track.name,
      artist: track.artist || "",
      dur: Math.round((track.duration || 0) / 1000),
      album: track.album || "",
      lang: lang
    });
    const j = await (await fetch("/api/youtube-search?" + qs)).json();
    const out = { id: j.videoId || null, alts: j.alts || [], error: j.error };
    if (out.id) { try { localStorage.setItem(ck, JSON.stringify({ id: out.id, alts: out.alts })); } catch {} }
    return out;
  })().finally(() => inflight.delete(ck));
  inflight.set(ck, pr);
  return pr;
}

export default function PlayerProvider({ children }) {
  const yt = useRef(null), ready = useRef(false), pending = useRef(null), favsRef = useRef(null), wrapRef = useRef(null), tokRef = useRef(0), autoRef = useRef(false), loadedAt = useRef(0), advRef = useRef(0), altsRef = useRef([]), silentRef = useRef(null), sleepRef = useRef({ t: null, f: null }), cancelRef = useRef(new Set());
  const [s, setS] = useState({ currentTrack: null, prevTrack: null, isPlaying: false, duration: 0, volume: 80, queue: [], queueIndex: 0, arc: false, queueLoading: false, notice: "", finished: 0, sleep: null, loading: false });
  const [time, setTime] = useState(0);
  const [toast, setToast] = useState(""); const toastT = useRef(null);
  const upd = (p) => setS((o) => ({ ...o, ...p }));
  const stateRef = useRef(s); stateRef.current = s;

  const load = useCallback(async (track, queue, idx, arc = false, auto = false, options = {}) => {
    const tok = ++tokRef.current; // the newest pick always wins
    autoRef.current = auto || !!arc; // journeys and automatic changes may skip songs that can't be played
    setS((o) => ({ ...o, prevTrack: o.currentTrack, currentTrack: track, queue, queueIndex: idx, arc, notice: "", finished: 0, loading: true, isPlaying: false })); setTime(0);
    try { yt.current?.stopVideo?.(); } catch {} // silence the old song right away so the sound always matches the banner
    pending.current = null; altsRef.current = [];
    // Cancel any previous inflight requests that might still be pending
    cancelRef.current.forEach(c => c());
    cancelRef.current = new Set();
    let r = { id: null };
    try { r = await resolveId(track); } catch {}
    if (tokRef.current !== tok) return; // another song was picked meanwhile
    if (!r.id) {
      const problem = youtubeProblem(r.error); // a key / quota / network problem is not the song's fault: stop and say so, don't skip
      if (problem) { upd({ isPlaying: false, loading: false, notice: problem }); return; }
      if (autoRef.current && idx + 1 < queue.length) { notify(`Skipped "${track.name}" (no playable version found)`); return load(queue[idx + 1], queue, idx + 1, arc, true, options); }
      upd({ isPlaying: false, loading: false, notice: `Couldn't find a playable version of "${track.name}". Try another song.` }); return;
    }
    altsRef.current = [...(r.alts || [])];
    loadedAt.current = Date.now();
    if (ready.current && typeof yt.current?.loadVideoById === "function") { yt.current.loadVideoById(r.id); yt.current.setVolume?.(stateRef.current.volume); } else pending.current = r.id;
    recordPlay(track, { ...arc, source: options.source, skipHistory: options.skipHistory });
    queue.slice(idx + 1, idx + 2).forEach((t) => resolveId(t).catch(() => {})); // warm up the next songs so changes are instant
  }, []);

  const getFavs = async () => {
    if (favsRef.current) return favsRef.current;
    try { const { data } = await supabase.from("user_favourites").select("artist_name"); favsRef.current = (data || []).map((d) => d.artist_name); } catch { favsRef.current = []; }
    return favsRef.current;
  };
  const playSmart = async (track) => {
    load(track, [track], 0, false, false, { source: 'home' }); // start right away, then fill the queue in the background
    upd({ queueLoading: true });
    try {
      const base = await getFavs();
      const favs = [...new Set([...base, ...tasteArtists(3)])].slice(0, 3);
      const local = relatedLocal(track, favs, localSongs);

      // Get history to track played songs (use name|artist keys to match what journey API returns)
      const { getHistory } = await import('@/lib/taste');
      const history = getHistory ? getHistory() : [];
      const playedNames = new Set(history.map((t) => (t.name + t.artist).toLowerCase()));
      const userQueuedPlayed = stateRef.current.queue.filter((t) => t.userQueued).map((t) => (t.name + t.artist).toLowerCase());

      // Fetch related tracks
      const qs = new URLSearchParams({ artist: track.artist || "", release: track.release_id || "", album_id: track.album_id || "", favs: favs.join("|") });
      const d = await (await fetch(`/api/related?${qs}`)).json();

      // Build queue with prioritization
      const allTracks = dedupe([...(d.tracks || []), ...local]);

      // Filter out already played songs
      const freshTracks = allTracks.filter((t) => {
        const k = (t.name + t.artist).toLowerCase();
        return !playedNames.has(k) && !userQueuedPlayed.includes(k) && t.track_id !== track.track_id;
      });

      // Prioritize: same album > same language > same artist > favourite artists > everything else
      const sameAlbumTracks = freshTracks.filter((t) => t.album === track.album || (t.album_id && t.album_id === track.album_id));
      const sameLangTracks = freshTracks.filter((t) => t.lang === track.lang && !sameAlbumTracks.includes(t));
      const favArtistTracks = freshTracks.filter((t) => favs.some((f) => t.artist?.toLowerCase().includes(f.toLowerCase())) && !sameAlbumTracks.includes(t) && !sameLangTracks.includes(t));
      const otherTracks = freshTracks.filter((t) => !sameAlbumTracks.includes(t) && !sameLangTracks.includes(t) && !favArtistTracks.includes(t));

      const queue = [track, ...stateRef.current.queue.filter((t) => t.userQueued), ...sameAlbumTracks, ...sameLangTracks, ...favArtistTracks, ...otherTracks].slice(0, 12);
      setS((o) => ({ ...o, queue }));
      upd({ queueLoading: false });
    } catch {
      upd({ queueLoading: false });
    }
  };
  const setQueue = (queue, arc) => upd(arc === undefined ? { queue } : { queue, arc });
  const play = (track, queue = [track], idx = 0, arc, options = {}) => { const c = stateRef.current; load(track, queue, idx, arc === undefined ? (queue === c.queue || queue === c.arc?.journey?.tracks ? c.arc : false) : arc, false, options); };
  const jump = (i, auto = false) => { const { queue, arc } = stateRef.current; if (queue[i]) load(queue[i], queue, i, arc, auto); };
  const next = () => jump(stateRef.current.queueIndex + 1, true);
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
    const atEnd = () => { const now = Date.now(); if (now - advRef.current < 1000) return; advRef.current = now; const q = stateRef.current; if (q.sleep?.mode === "track") { upd({ isPlaying: false, sleep: null }); return; } if (q.queueIndex + 1 >= q.queue.length) upd({ isPlaying: false, finished: Date.now() }); else next(); };
    const create = () => {
      if (cancelled || !wrapRef.current) return;
      wrapRef.current.innerHTML = "";
      const el = document.createElement("div"); wrapRef.current.appendChild(el);
      const looksRight = () => { try { const t = stateRef.current.currentTrack, vd = player.getVideoData?.(); if (!t || !vd?.title) return true; const lang = t.lang || inferLang(t.genre); return titleMatches(vd.title, t.name, lang); } catch { return true; } };
      const YTState = window.YT?.PlayerState;
      try {
        player = new window.YT.Player(el, { height: "1", width: "1", playerVars: { playsinline: 1, rel: 0 }, events: {
          onReady: () => { if (cancelled) return; yt.current = player; ready.current = true;
            if (pending.current) { player.loadVideoById(pending.current); player.setVolume?.(stateRef.current.volume); pending.current = null; } },
          onError: (e) => { // try a backup video first
            console.error('[YT Player] Error:', e.data);
            const alt = altsRef.current.shift();
            if (alt && player?.loadVideoById) { player.loadVideoById(alt); return; }
            const name = stateRef.current.currentTrack?.name || "this song";
            if (autoRef.current) { notify(`Skipped "${name}" (couldn't play it)`); atEnd(); }
            else upd({ isPlaying: false, loading: false, notice: `Couldn't play "${name}". Try another song.` });
          },
          onStateChange: (e) => { if (cancelled || !YTState) return;
            if (e.data === YTState.PLAYING) {
              if (!looksRight() && altsRef.current.length) { player.loadVideoById(altsRef.current.shift()); return; } // wrong video: use a backup
              upd({ isPlaying: true, loading: false, duration: player.getDuration() });
            } else if (e.data === YTState.PAUSED) upd({ isPlaying: false });
            else if (e.data === YTState.ENDED) { if (Date.now() - loadedAt.current < 1500) return; atEnd(); } } } });
      } catch (e) {
        console.error('[YT Player] Failed to create player:', e);
        notify("Failed to initialize YouTube player. Try refreshing.");
      }
    };
    if (window.YT?.Player) create();
    else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev && prev(); create(); };
      if (!document.getElementById("yt-iframe-api")) { const t = document.createElement("script"); t.id = "yt-iframe-api"; t.src = "https://www.youtube.com/iframe_api"; document.body.appendChild(t); }
    }
    const iv = setInterval(() => {
        const pl = yt.current;
        if (ready.current && stateRef.current.isPlaying && typeof pl?.getCurrentTime === "function") {
          const pos = pl.getCurrentTime();
          setTime(pos);
          const dur = pl.getDuration?.() || 0;
          if (dur > 0 && "mediaSession" in navigator) {
            try {
              navigator.mediaSession.setPositionState({ duration: dur, position: Math.min(pos, dur), playbackRate: 1 });
            } catch {}
          }
        }
      }, 500);
    return () => { clearTimeout(sleepRef.current.t); clearInterval(sleepRef.current.f); cancelled = true; ready.current = false; yt.current = null; clearInterval(iv); try { player?.destroy?.(); } catch {}
      window.removeEventListener("favs-changed", resetFavs); sub?.subscription?.unsubscribe(); };
  }, []);

  const curTrack = s.currentTrack;

  // Lock-screen media controls: combine metadata, playback state, and action handlers
  // IMPORTANT: We register handlers INSIDE this effect so they're re-registered after each metadata change
  // Some Android versions clear handlers when MediaMetadata is reassigned
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;

    const ms = navigator.mediaSession;

    // Diagnostic logging
    console.log('[MediaSession] Effect running, track:', curTrack?.track_id || 'none');

    // Helper to set action handlers safely
    const setAction = (name, handler) => {
      if (!handler) {
        ms.setActionHandler(name, null);
      } else {
        try {
          ms.setActionHandler(name, handler);
        } catch (e) {
          console.error(`[MediaSession] Error setting ${name}:`, e);
        }
      }
    };

    if (!curTrack) {
      ms.metadata = null;
      ms.playbackState = "paused";
      // Clear all handlers when no track
      console.log('[MediaSession] Clearing handlers - no track');
      ["play", "pause", "previoustrack", "nexttrack"].forEach(h => setAction(h, null));
      // Pause silent audio when no track to release media session
      if (silentRef.current && !silentRef.current.paused) {
        silentRef.current.pause();
      }
      return;
    }

    try {
      // Build artwork array with multiple sizes for Android media session
      // Android requires at least one artwork item for the media session to be valid
      const artwork = [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" }
      ];

      if (curTrack.cover) {
        // Extract the actual size from the URL
        const m = curTrack.cover.match(/(\d+)x(\d+)/);
        const sizes = m ? `${m[1]}x${m[2]}` : "any";
        artwork.push({ src: curTrack.cover, sizes, type: "image/jpeg", purpose: "any" });
      }

      ms.metadata = new MediaMetadata({
        title: curTrack.name,
        artist: curTrack.artist,
        album: curTrack.album || "MusicZ",
        artwork
      });

      // Set playbackState based on actual play state
      ms.playbackState = stateRef.current.isPlaying ? "playing" : "paused";

      const cur = () => yt.current?.getCurrentTime?.() || 0;

      // Set action handlers for media controls
      // Using inline handlers that read from stateRef to always have current state
      setAction("play", () => {
        try {
          console.log('[MediaSession] Play handler called');
          yt.current?.playVideo?.();
        } catch (e) {
          console.error('[MediaSession] Play error:', e);
        }
      });
      setAction("pause", () => {
        try {
          console.log('[MediaSession] Pause handler called');
          yt.current?.pauseVideo?.();
        } catch (e) {
          console.error('[MediaSession] Pause error:', e);
        }
      });
      // Note: We do NOT register seekbackward/seekforward handlers on Android because
      // doing so causes Android lock screen to hide nexttrack/previoustrack buttons
      // See: https://issues.chromium.org/issues/513785859
      setAction("previoustrack", () => {
        const { queueIndex, queue } = stateRef.current;
        if (queueIndex > 0 && queue[queueIndex - 1]) {
          load(queue[queueIndex - 1], queue, queueIndex - 1, false, true);
        }
      });
      setAction("nexttrack", () => {
        const { queueIndex, queue } = stateRef.current;
        if (queue[queueIndex + 1]) {
          load(queue[queueIndex + 1], queue, queueIndex + 1, false, true);
        }
      });

      // Diagnostic: verify handlers are set
      console.log('[MediaSession] Handlers set, metadata title:', curTrack?.name);
    } catch (e) {
      console.error('[MediaSession] Error in handler setup:', e);
    }
  }, [curTrack?.track_id, load]);

  // Silent audio loop to keep media session alive on Android/Chrome for lock screen and home screen controls
  // This is required for Android to show media controls on lock screen and home screen
  useEffect(() => {
    if (typeof navigator === "undefined") return;

    // Create silent audio element once
    if (!silentRef.current) {
      const a = new Audio(SILENT);
      a.loop = true;
      // The WAV file is completely silent (all zeros), so no need to mute
      silentRef.current = a;
    }

    // Start the silent audio when there's a track to keep the media session active
    const audio = silentRef.current;
    if (s.currentTrack) {
      if (audio.paused) {
        audio.play().catch(() => {});
      }
    } else {
      audio.pause();
    }
  }, [s.currentTrack?.track_id]);

  // Cleanup silent audio on unmount
  useEffect(() => {
    return () => {
      if (silentRef.current) {
        try {
          silentRef.current.pause();
        } catch {}
      }
    };
  }, []);

  const actions = useMemo(() => ({ play, playSmart, jump, next, prev, toggle, seek, setVolume, setQueue, setSleep, playNext, addToQueue, notify, removeFromHistory }), []);
  const value = useMemo(() => ({ ...s, ...actions }), [s]);
  return (
    <ActCtx.Provider value={actions}><IdCtx.Provider value={s.currentTrack?.track_id || s.prevTrack?.track_id || null}><TimeCtx.Provider value={time}><Ctx.Provider value={value}>
      {children}
      <div ref={wrapRef} style={{ position: "fixed", width: 1, height: 1, opacity: 0, top: -9999 }} aria-hidden="true" />
      {toast && <div role="status" className="fixed left-1/2 -translate-x-1/2 bottom-40 md:bottom-28 z-[80] bg-fg text-bg px-4 py-2 rounded-full text-sm font-medium border-2 border-line">{toast}</div>}
    </Ctx.Provider></TimeCtx.Provider></IdCtx.Provider></ActCtx.Provider>
  );
}