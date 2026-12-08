import { NextResponse } from "next/server";
import { searchSongs, artistSongs, LANGS } from "@/lib/itunes";
import { MOOD_DEFS, journeyWeights } from "@/lib/journey";

const COORD = { sad:[.15,.25], angry:[.15,.85], bored:[.4,.2], happy:[.9,.7], overwhelmed:[.2,.6], energetic:[.8,.95], calm:[.65,.15], nostalgic:[.5,.35], intense:[.4,.95], confident:[.8,.8], study:[.55,.25], workout:[.75,1], sleep:[.5,.05], "feel good":[.9,.6], love:[.7,.5], peace:[.3,.35], joy:[.9,.4] };
const MIN_YEAR = new Date().getFullYear() - 15; // recent songs only: past 15 years
const INDIAN = ["telugu", "tamil", "hindi", "bollywood", "kannada", "malayalam", "punjabi", "bengali", "marathi", "gujarati", "bhojpuri", "indian", "desi", "devotional", "tollywood", "kollywood"];
const ENGLISH = ["pop", "rock", "hip-hop", "rap", "alternative", "r&b", "soul", "dance", "electronic", "singer", "country", "indie", "metal", "reggae", "jazz", "blues"];
const GENERIC = ["top hits", "latest songs", "best songs"];
// Strict language check: a song only counts for a language if its iTunes genre belongs to that language
const inLang = (t, l) => { const g = (t.genre || "").toLowerCase(); return l === "english" ? !INDIAN.some((x) => g.includes(x)) && ENGLISH.some((x) => g.includes(x)) : (LANGS[l] || []).some((x) => g.includes(x)); };
const isRecent = (t) => Number(t.year) >= MIN_YEAR;
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
const key = (t) => (t.name + t.artist).toLowerCase();
const dedupe = (l) => { const s = new Set(); return l.filter((t) => (s.has(key(t)) ? false : s.add(key(t)))); };
const interleave = (groups) => { const out = []; for (let i = 0; groups.some((g) => i < g.length); i++) groups.forEach((g) => g[i] && out.push(g[i])); return out; };
const nearest = (pt) => Object.entries(COORD).sort((a, b) => Math.hypot(a[1][0] - pt[0], a[1][1] - pt[1]) - Math.hypot(b[1][0] - pt[0], b[1][1] - pt[1]))[0][0];
const recentFirst = (list) => [...shuffle(list.filter(isRecent)), ...shuffle(list.filter((t) => !isRecent(t)))];

// songs for one mood; with languages chosen, every song must be in one of them
async function pool(mood, langs, deep) {
  const kws = MOOD_DEFS[mood].keywords.slice(0, deep ? 2 : 1);
  return gather(kws, langs, deep ? 60 : 80);
}
async function gather(kws, langs, limit) {
  const L = langs.length ? langs : [""];
  const jobs = [];
  for (const l of L) for (const k of kws) jobs.push(searchSongs(`${k} ${l}`.trim(), limit).then((r) => r.map((t) => ({ ...t, lang: l }))).catch(() => []));
  const by = {};
  (await Promise.all(jobs)).flat().forEach((t) => (by[t.lang] ||= []).push(t));
  return interleave(Object.entries(by).map(([l, list]) => recentFirst(dedupe(list).filter((t) => !l || inLang(t, l)))));
}

async function handle(o) {
  const { from, to } = o;
  if (!MOOD_DEFS[from] || !MOOD_DEFS[to]) return NextResponse.json({ tracks: [], error: "mood" }, { status: 400 });
  const langs = (o.langs || []).map((x) => String(x).toLowerCase()).filter((x) => LANGS[x]).slice(0, 4);
  const n = Math.min(50, Math.max(5, Number(o.length) || 12));
  const style = o.style === "lift" ? "lift" : "roundtrip";
  const speed = ["gentle", "balanced", "quick"].includes(o.speed) ? o.speed : "balanced";
  const favs = (o.favs || []).map(String).slice(0, 3);
  const used = new Set((o.exclude || []).map(String));
  try {
    const ws = journeyWeights(n, style, speed);
    const [A, B] = [COORD[from], COORD[to]];
    const moodAt = ws.map((w) => nearest([A[0] + (B[0] - A[0]) * w, A[1] + (B[1] - A[1]) * w]));
    const needed = [...new Set(moodAt)];
    const [pools, favLists, generic] = await Promise.all([
      Promise.all(needed.map((m) => pool(m, langs, m === from || m === to))),
      Promise.all(favs.map((a) => artistSongs(a, 15).catch(() => []))),
      gather(GENERIC, langs, 100), // same-language backup so we can always reach the song count
    ]);
    const P = Object.fromEntries(needed.map((m, i) => [m, pools[i]]));
    const fv = dedupe(favLists.flat()).filter((t) => !langs.length || langs.some((l) => inLang(t, l)));
    const favSongs = recentFirst(fv);
    const take = (list) => { for (const t of list) { const k = key(t); if (!used.has(k)) { used.add(k); return t; } } return null; };
    const out = [];
    ws.forEach((w, i) => {
      const m = moodAt[i];
      let t = null, reason = MOOD_DEFS[m].label;
      if (i % 4 === 3) { t = take(favSongs); if (t) reason = "Your artist"; }
      if (!t) t = take(P[m]);
      if (!t) for (const mm of needed) { t = take(P[mm]); if (t) break; }
      if (!t) t = take(generic);
      if (t) out.push({ ...t, w, mood: m, reason });
    });
    return NextResponse.json({ tracks: out, keys: out.map(key) });
  } catch { return NextResponse.json({ tracks: [], error: "network" }, { status: 502 }); }
}
export async function POST(req) { try { return await handle(await req.json()); } catch { return NextResponse.json({ tracks: [], error: "bad_request" }, { status: 400 }); } }
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  return handle({ from: sp.get("from"), to: sp.get("to"), langs: (sp.get("lang") || "").split(",").filter(Boolean), length: sp.get("length"), style: sp.get("style"), speed: sp.get("speed"), favs: (sp.get("favs") || "").split("|").filter(Boolean) });
}
