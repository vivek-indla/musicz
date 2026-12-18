"use client";
import { useEffect, useMemo, useRef, useState } from "react";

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

const parseLrc = (lrc) => lrc.split("\n").map((l) => { const m = l.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/); return m ? { t: +m[1] * 60 + +m[2], text: m[3] } : null; }).filter(Boolean);
const MODES = [["english", "English"], ["original", "Original"], ["both", "Both"]];

export default function LyricsView({ track, time }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tr, setTr] = useState(null);
  const [trLoading, setTrLoading] = useState(false);
  const [trErr, setTrErr] = useState(false);
  const [mode, setMode] = useState("english");
  const [lang, setLang] = useState(null);
  const activeRef = useRef(null);

  useEffect(() => { try { const m = localStorage.getItem("musicz:lyricsMode"); if (m) setMode(m); } catch {} }, []);
  const pick = (m) => { setMode(m); try { localStorage.setItem("musicz:lyricsMode", m); } catch {} };

  // Derive language from track lang field or genre
  useEffect(() => {
    if (track?.lang) {
      setLang(track.lang);
    } else if (track?.genre) {
      setLang(inferLang(track.genre));
    } else {
      setLang(null);
    }
  }, [track?.track_id, track?.lang, track?.genre]);

  useEffect(() => {
    if (!track) return;
    let live = true; setData(null); setLoading(true);
    const qs = new URLSearchParams({
      title: track.name,
      artist: (track.artist || "").split(", ")[0],
      duration: Math.round((track.duration || 0) / 1000),
      lang: lang || ""
    });
    fetch("/api/lyrics?" + qs).then((r) => r.json()).then((d) => { if (live) { setData(d); setLoading(false); } }).catch(() => { if (live) { setData({}); setLoading(false); } });
    return () => { live = false; };
  }, [track?.track_id, lang]);

  const lines = useMemo(() => (data?.synced ? parseLrc(data.synced) : []), [data]);
  const plain = useMemo(() => (!lines.length && data?.plain ? data.plain.split("\n") : []), [data, lines]);
  const texts = lines.length ? lines.map((l) => l.text) : plain;

  useEffect(() => { // translate to English (skipped automatically when the song is already English)
    setTr(null); setTrErr(false);
    if (!texts.some((t) => t.trim())) return;
    let live = true; setTrLoading(true);
    fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines: texts }) })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => { if (live) { setTr(d); setTrLoading(false); } })
      .catch(() => { if (live) { setTrErr(true); setTrLoading(false); } });
    return () => { live = false; };
  }, [data]);

  const eng = tr && tr.source && tr.source !== "en" ? tr.lines : null;
  const m = eng ? mode : "original";
  const line = (orig, i) => {
    const en = eng?.[i];
    if (m === "both" && en && en.trim() !== orig.trim()) return <><span className="block text-xs text-mute">{orig}</span><span className="block">{en}</span></>;
    return m === "english" && en ? en : orig;
  };

  let active = -1;
  for (let i = 0; i < lines.length; i++) { if (lines[i].t <= time) active = i; else break; }
  useEffect(() => { activeRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [active]);

  if (!track) return <p className="text-mute">Play a song to see its lyrics.</p>;
  if (loading) return <div className="space-y-3">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-5" />)}</div>;
  if (!lines.length && !plain.length) return <p className="text-mute">🎵 No lyrics found for this song.</p>;
  return (
    <div>
      {eng && <div className="flex gap-2 mb-3">{MODES.map(([id, label]) => <button key={id} onClick={() => pick(id)} className={`px-3 py-1 rounded-full text-sm border-2 border-line ${mode === id ? "bg-accent text-white" : "bg-card"}`}>{label}</button>)}</div>}
      {trLoading && <p className="text-xs text-mute mb-2">Translating to English…</p>}
      {trErr && <p className="text-xs text-mute mb-2">English translation isn't available right now. Showing the original.</p>}
      {lines.length ? (
        <div className="space-y-3 py-4">{lines.map((l, i) => <p key={i} ref={i === active ? activeRef : null} className={`transition-all ${i === active ? "text-xl font-bold" : "text-mute"}`}>{l.text ? line(l.text, i) : "♪"}</p>)}</div>
      ) : (
        <div className="leading-7">{plain.map((t, i) => (t.trim() ? <p key={i}>{line(t, i)}</p> : <div key={i} className="h-3" />))}</div>
      )}
    </div>
  );
}