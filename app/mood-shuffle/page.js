"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import PageFade from "@/components/PageFade";
import SongCard from "@/components/SongCard";
import Cover from "@/components/Cover";
import { usePlayer } from "@/components/PlayerProvider";
import { MOOD_DEFS, mixColor, timeSuggestion } from "@/lib/journey";
import { supabase, getUser } from "@/lib/supabase";

const LS = "musicz:lastJourney";
const LANGS = ["Telugu", "Hindi", "Tamil", "Kannada", "Malayalam", "Punjabi", "English"];
const FACES = ["😞", "😕", "😐", "🙂", "😄"];
const moods = Object.keys(MOOD_DEFS);
const seg = "px-4 py-2 rounded-xl border-2 border-line font-medium";

async function updateRow(id, patch) { if (id) await supabase.from("mood_history").update(patch).eq("id", id); }

export default function MoodShuffle() {
  const p = usePlayer();
  const [stage, setStage] = useState("setup"); // setup | loading | live | done
  const [from, setFrom] = useState(null), [to, setTo] = useState(null);
  const [feel, setFeel] = useState(0), [langs, setLangs] = useState([]);
  const [n, setN] = useState(12), [style, setStyle] = useState("roundtrip"), [speed, setSpeed] = useState("balanced");
  const [journey, setJourney] = useState(null), [err, setErr] = useState("");
  const [feelAfter, setFeelAfter] = useState(0), [saved, setSaved] = useState(null), [copied, setCopied] = useState(false);
  const [extending, setExtending] = useState(false);
  const sug = timeSuggestion();

  useEffect(() => {
    // Sync with player state - restore journey from player if available on initial load
    // This handles page refreshes mid-journey
    // Use a stable key: first and last track IDs plus track count
    const playerJourneyKey = p.arc?.journey ? p.arc.journey.tracks?.[0]?.track_id + '-' + p.arc.journey.tracks?.slice(-1)[0]?.track_id + '-' + (p.arc.journey.tracks?.length || 0) : null;
    const localJourneyKey = journey ? journey.tracks?.[0]?.track_id + '-' + journey.tracks?.slice(-1)[0]?.track_id + '-' + (journey.tracks?.length || 0) : null;

    if (!journey && p.arc?.journey && !p.finished) {
      setJourney(p.arc.journey);
      setStage("live");
    }
  }, [p.arc?.journey?.tracks?.length, p.finished, journey]);
  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(LS) || "null"); if (s?.tracks?.length) setSaved(s); } catch {}
  }, []);
  useEffect(() => { // remember progress so the journey can be continued later
    if (stage === "live" && journey) try { localStorage.setItem(LS, JSON.stringify({ ...journey, index: p.queueIndex })); } catch {}
  }, [p.queueIndex, stage]);
  useEffect(() => {
    if (stage === "live" && p.finished && journey) {
      setStage("done"); updateRow(journey.historyId, { songs_played: journey.tracks.length });
      try { localStorage.removeItem(LS); } catch {}
    }
  }, [p.finished]);

  const begin = (j, index = 0) => {
    setJourney(j); setStage("live"); setSaved(null);
    p.play(j.tracks[index], j.tracks, index, { colors: j.colors, journey: j });
  };
  const build = async ({ from, to, langs, n, style, speed, feelBefore, used = [], historyId = null }) => {
    const u = await getUser();
    let favs = [];
    if (u) { const { data } = await supabase.from("user_favourites").select("artist_name"); favs = (data || []).map((d) => d.artist_name); }
    const res = await fetch("/api/journey", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, langs: (langs || []).map((l) => l.toLowerCase()), length: n, style, speed, favs: favs.slice(0, 3), exclude: used }) });
    const d = await res.json();
    if (!d.tracks?.length) return null;
    const colors = d.tracks.map((t) => mixColor(MOOD_DEFS[from].color, MOOD_DEFS[to].color, t.w));
    return { u, journey: { from, to, langs, n: d.tracks.length, style, speed, tracks: d.tracks, colors, feelBefore, historyId, used: [...used, ...(d.keys || [])] } };
  };
  const start = async () => {
    setErr("");
    if (!from || !to) return setErr("Pick how you feel now and how you want to feel.");
    if (from === to) return setErr("Pick two different moods.");
    if (!feel) return setErr("Tell us how you feel right now (the faces).");
    setStage("loading");
    try {
      const r = await build({ from, to, langs, n, style, speed, feelBefore: feel });
      if (!r) { setErr("Couldn't build a journey right now. Wait a few seconds and try again."); return setStage("setup"); }
      const { u, journey: j } = r;
      if (u) {
        const base = { user_id: u.id, current_mood: from, target_mood: to, songs_played: 0 };
        let h = await supabase.from("mood_history").insert({ ...base, feel_before: feel, songs_total: j.n, language: langs.join(",") || null }).select("id").single();
        if (h.error) h = await supabase.from("mood_history").insert(base).select("id").single();
        j.historyId = h.data?.id || null;
      }
      begin(j);
    } catch { setErr("Couldn't reach the server. Check your connection."); setStage("setup"); }
  };
  // Same feelings, same number of songs, different songs
  const retry = async () => {
    if (!journey) return;
    setErr(""); const back = stage; setStage("loading");
    try {
      const r = await build({ ...journey, used: journey.used || [] });
      if (!r) { setErr("Couldn't find new songs right now. Try again in a moment."); return setStage(back); }
      begin(r.journey);
    } catch { setErr("Couldn't reach the server. Check your connection."); setStage(back); }
  };
  // Add 5 more songs in the mood the journey is in now
  const extend = async () => {
    if (!journey || extending) return;
    setErr(""); setExtending(true);
    try {
      const old = journey.tracks, last = old[old.length - 1], mood = last.mood || journey.to;
      const r = await build({ ...journey, from: mood, to: mood, n: 5, used: journey.used || [] });
      if (!r) { setErr("Couldn't find more songs right now. Try again in a moment."); return; }
      const add = r.journey.tracks.map((t) => ({ ...t, w: last.w }));
      const tracks = [...old, ...add], colors = [...journey.colors, ...add.map(() => journey.colors[journey.colors.length - 1])];
      const j = { ...journey, tracks, colors, n: tracks.length, used: r.journey.used };
      setJourney(j);
      if (stage === "done" || p.finished) { setStage("live"); p.play(tracks[old.length], tracks, old.length, { colors, journey: j }); }
      else p.setQueue(tracks, { colors, journey: j });
    } catch { setErr("Couldn't reach the server. Check your connection."); }
    finally { setExtending(false); }
  };
  const rate = (v) => { setFeelAfter(v); updateRow(journey.historyId, { feel_after: v }); };
  const reset = () => { setStage("setup"); setJourney(null); setFeelAfter(0); };

  const Chip = ({ m, active, onClick }) => <button onClick={onClick} style={active ? { background: MOOD_DEFS[m].color, color: "#fff" } : {}} className="px-4 py-2 rounded-full border-2 border-line bg-card font-medium">{MOOD_DEFS[m].label}</button>;
  const Seg = ({ on, onClick, children }) => <button onClick={onClick} className={`${seg} ${on ? "bg-accent text-white" : "bg-card"}`}>{children}</button>;

  if (stage === "loading") return <PageFade><h1 className="text-3xl font-black mb-4">Building your journey…</h1><div className="space-y-3">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-16" />)}</div></PageFade>;

  if (stage === "setup") return (
    <PageFade>
      <h1 className="text-3xl font-black mb-1">Mood shuffle</h1>
      <p className="text-mute mb-5">Tell us where you are and where you want to be. We'll build the songs in between.</p>
      <div className="grid gap-3 sm:grid-cols-2 mb-6">
        <button onClick={() => setTo(sug.to)} className="glass p-3 text-left"><p className="text-xs text-mute">Suggestion</p><p className="font-medium">{sug.text}</p></button>
        {saved && <button onClick={() => begin(saved, saved.index || 0)} className="glass p-3 text-left"><p className="text-xs text-mute">Continue your last journey</p><p className="font-medium">{MOOD_DEFS[saved.from]?.label} → {MOOD_DEFS[saved.to]?.label}, song {(saved.index || 0) + 1} of {saved.tracks.length}</p></button>}
      </div>
      <h2 className="font-bold mb-2">I feel</h2><div className="flex flex-wrap gap-2 mb-5">{moods.map((m) => <Chip key={m} m={m} active={from === m} onClick={() => setFrom(m)} />)}</div>
      <h2 className="font-bold mb-2">How are you feeling overall?</h2><div className="flex gap-2 mb-5">{FACES.map((f, i) => <button key={i} onClick={() => setFeel(i + 1)} aria-label={`Feeling ${i + 1} of 5`} className={`text-2xl w-12 h-12 rounded-xl border-2 border-line ${feel === i + 1 ? "bg-accent" : "bg-card"}`}>{f}</button>)}</div>
      <h2 className="font-bold mb-2">I want to feel</h2><div className="flex flex-wrap gap-2 mb-5">{moods.map((m) => <Chip key={m} m={m} active={to === m} onClick={() => setTo(m)} />)}</div>
      <h2 className="font-bold mb-1">Languages</h2><p className="text-xs text-mute mb-2">Pick one, or mix several. Songs are from the last 15 years.</p><div className="flex flex-wrap gap-2 mb-5"><Seg on={langs.length === 0} onClick={() => setLangs([])}>Any</Seg>{LANGS.map((l) => <Seg key={l} on={langs.includes(l)} onClick={() => setLangs((x) => (x.includes(l) ? x.filter((y) => y !== l) : x.length < 4 ? [...x, l] : x))}>{l}</Seg>)}</div>
      <div className="grid gap-5 sm:grid-cols-3 mb-6">
        <div><h2 className="font-bold mb-2">Length: {n} songs</h2><input type="range" min="5" max="50" value={n} onChange={(e) => setN(+e.target.value)} className="w-full accent-accent" aria-label="Journey length" /></div>
        <div><h2 className="font-bold mb-2">Style</h2><div className="flex gap-2"><Seg on={style === "roundtrip"} onClick={() => setStyle("roundtrip")}>Round trip</Seg><Seg on={style === "lift"} onClick={() => setStyle("lift")}>Lift</Seg></div></div>
        <div><h2 className="font-bold mb-2">Mood changes</h2><div className="flex gap-2 flex-wrap">{["gentle", "balanced", "quick"].map((s) => <Seg key={s} on={speed === s} onClick={() => setSpeed(s)}><span className="capitalize">{s}</span></Seg>)}</div></div>
      </div>
      <p className="text-xs text-mute mb-4">Round trip: start in your target mood, then ease back. Lift: start where you are and end in your target mood.</p>
      {err && <p className="text-red-500 text-sm mb-3" role="alert">{err}</p>}
      <button onClick={start} className="bg-accent text-white rounded-xl px-6 py-3 font-bold border-2 border-line">Start journey</button>
    </PageFade>
  );

  const { tracks } = journey || { tracks: [] };
  const cur = (p.currentTrack && p.currentTrack.w !== undefined) ? p.currentTrack : (tracks[p.queueIndex]);
  const idx = Math.max(0, tracks.findIndex((t) => t.track_id === cur?.track_id));
  const A = MOOD_DEFS[journey?.from], B = MOOD_DEFS[journey?.to], w = cur?.w ?? 0;
  const bg = (A && B) ? mixColor(A.color, B.color, w) : "rgb(108, 92, 231)";

  if (stage === "done") {
    const lift = feelAfter ? feelAfter - journey.feelBefore : null;
    const text = `I took a ${tracks.length}-song journey from ${A.label} to ${B.label} on MusicZ${lift > 0 ? ` and my mood lifted +${lift}` : ""}.`;
    const share = async () => { try { if (navigator.share) await navigator.share({ title: "MusicZ journey", text }); else { await navigator.clipboard.writeText(text); setCopied(true); } } catch {} };
    return (
      <PageFade>
        <div className="relative overflow-hidden glass p-6 text-center" style={{ background: bg, color: "#fff" }}>
          {Array.from({ length: 24 }).map((_, i) => <span key={i} className="absolute top-0 w-2 h-3 rounded-sm" style={{ left: `${(i * 4.2) % 100}%`, background: tracks[i % tracks.length].w > 0.5 ? B.color : A.color, filter: "brightness(1.4)", animation: `fall ${2 + (i % 5) * 0.4}s ${(i % 6) * 0.2}s ease-in both` }} />)}
          <h1 className="text-3xl font-black">Journey complete 🎉</h1>
          <p className="mt-1">{A.label} → {B.label} · {tracks.length} songs</p>
          <div className="flex justify-center gap-2 mt-4">{tracks.slice(0, 4).map((t) => <div key={t.track_id} className="w-16 h-16 rounded-lg border-2 border-white/80 overflow-hidden"><Cover track={t} /></div>)}</div>
        </div>
        <h2 className="font-bold mt-6 mb-2">How do you feel now?</h2>
        <div className="flex gap-2">{FACES.map((f, i) => <button key={i} onClick={() => rate(i + 1)} aria-label={`Feeling ${i + 1} of 5`} className={`text-2xl w-12 h-12 rounded-xl border-2 border-line ${feelAfter === i + 1 ? "bg-accent" : "bg-card"}`}>{f}</button>)}</div>
        {lift !== null && <p className="mt-3 font-medium" role="status">{lift > 0 ? `Mood lifted +${lift} 🚀` : lift === 0 ? "Steady. A calm landing." : "A little lower, and that's okay. Be kind to yourself."}</p>}
        <div className="flex flex-wrap gap-3 mt-6">
          <button onClick={share} className="bg-accent text-white rounded-xl px-5 py-2 border-2 border-line">{copied ? "Copied!" : "Share journey"}</button>
          <button onClick={extend} disabled={extending} className="rounded-xl px-5 py-2 border-2 border-line bg-card">{extending ? "Adding songs…" : "➕ Keep this mood going (+5)"}</button>
          <button onClick={retry} className="rounded-xl px-5 py-2 border-2 border-line bg-card">🔄 Different songs, same mood</button>
          <button onClick={reset} className="rounded-xl px-5 py-2 border-2 border-line bg-card">Start another</button>
          <Link href="/history" className="rounded-xl px-5 py-2 border-2 border-line bg-card">View history</Link>
        </div>
      </PageFade>
    );
  }

  return (
    <PageFade>
      <div className="glass p-5 text-white text-center transition-[background] duration-[1500ms]" style={{ background: bg }}>
        <p className="text-sm font-medium">{A.label} → {B.label}</p>
        <div className="mx-auto my-5 w-32 h-32 rounded-full border-4 border-white/80" style={{ background: "rgba(255,255,255,.25)", animation: "orb 1.2s ease-in-out infinite", animationPlayState: p.isPlaying ? "running" : "paused" }} aria-hidden="true" />
        <p className="text-xl font-black truncate">{cur?.name}</p>
        <p className="opacity-90 truncate">{cur?.artist}</p>
        <p className="text-sm mt-2">Leaning {w >= 0.5 ? B.label : A.label} · {Math.round(w * 100)}% {B.label}</p>
        <div className="flex justify-center flex-wrap gap-2 mt-4">{tracks.map((t, i) => <button key={i} onClick={() => p.jump(i)} aria-label={`Song ${i + 1}`} className="w-5 h-5 rounded-full border-2 border-white" style={{ background: mixColor(A.color, B.color, t.w), opacity: i < idx ? 0.45 : 1, transform: i === idx ? "scale(1.4)" : "none" }} />)}</div>
      </div>
      <div className="flex justify-between items-center mt-6 mb-3"><h2 className="font-bold">Your journey</h2><div className="flex gap-3"><button onClick={retry} className="text-sm px-3 py-1 rounded-full border-2 border-line bg-card">🔄 New songs</button><button onClick={() => { try { localStorage.removeItem(LS); } catch {} reset(); }} className="text-sm underline text-mute">End journey</button></div></div>
      {err && <p className="text-red-500 text-sm mb-2" role="alert">{err}</p>}
      <div className="space-y-3">{tracks.map((t, i) => <div key={t.track_id + i} className="flex gap-3 items-center"><span className="w-5 h-5 rounded-full shrink-0 border-2 border-line" style={{ background: mixColor(A.color, B.color, t.w) }} /><div className="flex-1 min-w-0"><SongCard track={t} queue={tracks} index={i} smart={false} /></div></div>)}</div>
      <div className="mt-6 text-center"><button onClick={extend} disabled={extending} className="bg-accent text-white rounded-xl px-6 py-3 font-bold border-2 border-line disabled:opacity-60">{extending ? "Adding songs…" : "➕ Continue (+5 songs)"}</button></div>
    </PageFade>
  );
}
