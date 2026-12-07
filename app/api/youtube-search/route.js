import { NextResponse } from "next/server";
const cache = new Map();
const iso = (s) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(s || ""); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
const norm = (s) => (s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
const STOP = new Set(["the", "a", "an", "of", "from", "feat", "ft", "official", "video", "audio", "lyrical", "song", "songs", "full"]);
const toks = (s) => norm(s).split(" ").filter((w) => w && !STOP.has(w));
const cleanTitle = (t) => (t || "").replace(/\(.*?\)|\[.*?\]/g, " ").replace(/\s[-–—]\s.*$/, " ").replace(/\s+/g, " ").trim();
const BAD = /\b(cover|karaoke|reaction|remix|live|slowed|reverb|8d|nightcore|instrumental|teaser|trailer|status|shorts|mashup)\b/;

function score(v, title, artist, dur) {
  const vt = norm(v.snippet?.title), ch = norm(v.snippet?.channelTitle), words = new Set(vt.split(" "));
  const tt = toks(title), hit = tt.length ? tt.filter((w) => words.has(w) || (w.length >= 5 && vt.includes(w))).length / tt.length : 0;
  const aHit = toks(artist).slice(0, 2).some((w) => words.has(w) || ch.includes(w));
  const len = iso(v.contentDetails?.duration);
  const durOk = !dur || Math.abs(len - dur) <= Math.max(25, dur * 0.2);
  const bad = BAD.test(vt) && !BAD.test(norm(title));
  return { id: v.id, hit, aHit, durOk, len, sc: hit * 5 + (aHit ? 2 : 0) + (durOk ? 2 : 0) - (bad ? 3 : 0) - (len && len < 90 ? 4 : 0) };
}
async function candidates(q, K, title, artist, dur) {
  const d = await (await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(q)}&type=video&videoEmbeddable=true&maxResults=8&key=${K}`)).json();
  if (d.error) { const e = new Error(d.error.errors?.[0]?.reason || "error"); e.reason = e.message; throw e; }
  const ids = (d.items || []).map((i) => i.id?.videoId).filter(Boolean);
  if (!ids.length) return [];
  const v = await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,status&id=${ids.join(",")}&key=${K}`)).json();
  return (v.items || []).filter((x) => x.status?.embeddable !== false).map((x) => score(x, title, artist, dur));
}

// Picks the video that is really this song (title + artist + length must fit), plus backups in case it can't be played
export async function GET(req) {
  const sp = new URL(req.url).searchParams, K = process.env.YOUTUBE_API_KEY;
  const rawTitle = (sp.get("title") || sp.get("q") || "").trim(), artist = (sp.get("artist") || "").trim(), dur = Number(sp.get("dur")) || 0;
  if (!rawTitle) return NextResponse.json({ videoId: null });
  if (!K) return NextResponse.json({ videoId: null, error: "no_key" });
  const title = cleanTitle(rawTitle) || rawTitle, first = artist.split(/,|&/)[0].trim();
  const ck = `${title}|${first}|${dur}`.toLowerCase();
  if (cache.has(ck)) return NextResponse.json(cache.get(ck));
  try {
    let all = await candidates(`${title} ${first}`.trim(), K, title, artist, dur);
    let good = all.filter((c) => c.hit >= 0.6).sort((a, b) => b.sc - a.sc);
    if (!good.length) { // second try with different words
      all = [...all, ...(await candidates(`${title} ${first} official video`.trim(), K, title, artist, dur))];
      good = all.filter((c) => c.hit >= 0.6).sort((a, b) => b.sc - a.sc);
    }
    if (!good.length) good = all.filter((c) => c.durOk && (c.aHit || c.hit >= 0.34) && c.len >= 90).sort((a, b) => b.sc - a.sc); // relaxed, still has to look like this song
    const seen = new Set(), list = good.filter((c) => !seen.has(c.id) && seen.add(c.id));
    if (!list.length) return NextResponse.json({ videoId: null, error: "nomatch" });
    const out = { videoId: list[0].id, alts: list.slice(1, 4).map((c) => c.id) };
    cache.set(ck, out);
    return NextResponse.json(out);
  } catch (e) { return NextResponse.json({ videoId: null, error: e.reason || "network" }); }
}
