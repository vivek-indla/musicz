import { NextResponse } from "next/server";
// Fetches lyrics at request time from LRCLIB (free community lyrics database). Nothing is stored in the project.
const cache = new Map();
const H = { "User-Agent": "MusicZ/0.1 (https://localhost:3000)" };
async function search(params) {
  const r = await fetch("https://lrclib.net/api/search?" + new URLSearchParams(params), { headers: H });
  const list = await r.json();
  return (Array.isArray(list) ? list : []).filter((x) => x.syncedLyrics || x.plainLyrics);
}
function inferLangFromGenre(genres) {
  if (!genres) return null;
  const g = genres.toLowerCase();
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
  return null;
}
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const title = (sp.get("title") || "").trim(), artist = (sp.get("artist") || "").trim();
  const dur = Number(sp.get("duration")) || 0;
  const lang = (sp.get("lang") || "").toLowerCase();
  if (!title) return NextResponse.json({ synced: "", plain: "" });
  const key = (title + "|" + artist + "|" + lang).toLowerCase();
  if (cache.has(key)) return NextResponse.json(cache.get(key));
  try {
    let list = await search({ track_name: title, artist_name: artist });
    if (!list.length) list = await search({ q: `${title} ${artist}` });
    // If language is specified, prefer results with that language
    if (lang) {
      const langMatches = list.filter((x) => x.language && x.language.toLowerCase() === lang);
      const fallbackMatches = list.filter((x) => !x.language);
      list = langMatches.length ? langMatches : fallbackMatches;
    }
    const close = (x) => !dur || !x.duration || Math.abs(x.duration - dur) <= 10;
    const pick = list.find((x) => x.syncedLyrics && close(x)) || list.find((x) => x.plainLyrics && close(x)) || list[0];
    const out = { synced: pick?.syncedLyrics || "", plain: pick?.plainLyrics || "" };
    if (pick) cache.set(key, out);
    return NextResponse.json(out);
  } catch { return NextResponse.json({ synced: "", plain: "", error: true }); }
}