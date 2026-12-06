import { NextResponse } from "next/server";
import { mb, toTrack, cache } from "@/lib/mb";
import { searchSongs, searchAlbums, LANGS } from "@/lib/itunes";

const STOP = new Set(["song", "songs", "movie", "film", "album"]);
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const raw = (sp.get("q") || "").trim().replace(/["\\]/g, "");
  if (!raw) return NextResponse.json({ results: [], albums: [] });
  const words = raw.toLowerCase().split(/\s+/);
  const explicit = (sp.get("lang") || "").toLowerCase();
  const lang = LANGS[explicit] ? explicit : words.find((w) => LANGS[w]) || "";
  const core = words.filter((w) => w !== lang && !STOP.has(w)).join(" ");
  const term = core || (lang ? lang + " songs" : raw);
  const key = `s2:${term}:${lang}`;
  if (cache.has(key)) return NextResponse.json(cache.get(key));

  const match = (g) => !lang || LANGS[lang].some((x) => (g || "").toLowerCase().includes(x));
  const rank = (list) => { const m = list.filter((x) => match(x.genre)); return m.length >= 3 || (m.length && explicit) ? [...m, ...list.filter((x) => !match(x.genre))].slice(0, m.length >= 3 && explicit ? m.length : 40) : list; };
  try {
    let [songs, albums] = await Promise.all([searchSongs(term, 50), searchAlbums(term, 10)]);
    if (!songs.length && lang) songs = await searchSongs(raw, 50);
    const out = { results: rank(songs).slice(0, 40), albums: rank(albums).slice(0, 8), language: lang };
    if (out.results.length || out.albums.length) { cache.set(key, out); return NextResponse.json(out); }
  } catch {}
  // fallback: MusicBrainz
  try {
    const d = await mb(`https://musicbrainz.org/ws/2/recording/?query=${encodeURIComponent(`recording:"${term}" OR artist:"${term}"`)}&fmt=json&limit=20`);
    return NextResponse.json({ results: (d.recordings || []).map(toTrack), albums: [], language: lang });
  } catch { return NextResponse.json({ results: [], albums: [], error: true }, { status: 502 }); }
}
