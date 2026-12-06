import { NextResponse } from "next/server";
import { mb, recordingsByArtist, cache } from "@/lib/mb";
import { albumTracks, artistSongs } from "@/lib/itunes";
import { getTrending } from "@/lib/trending";
// Queue = same album (film), then other songs by the singers on this song, then favourite artists
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const albumId = sp.get("album_id") || "", release = sp.get("release") || "", artist = sp.get("artist") || "";
  const favs = (sp.get("favs") || "").split("|").filter(Boolean).slice(0, 3);
  const key = ["r2", albumId, release, artist, favs.join("|")].join(":").toLowerCase();
  if (cache.has(key)) return NextResponse.json({ tracks: cache.get(key) });
  const out = [];
  const add = (list, reason) => list.forEach((t) => out.push({ ...t, reason }));
  const byArtist = async (name, n) => { try { const l = await artistSongs(name, n); if (l.length) return l; } catch {} try { return await recordingsByArtist(name, n); } catch { return []; } };

  if (/^\d+$/.test(albumId)) { try { add((await albumTracks(albumId)).tracks, "Same album"); } catch {} }
  else if (release) {
    try {
      const d = await mb(`https://musicbrainz.org/ws/2/release/${release}?inc=recordings+artist-credits&fmt=json`);
      add((d.media || []).flatMap((m) => m.tracks || []).map((t) => ({
        track_id: t.recording?.id || t.id, name: t.title, artist: t["artist-credit"]?.map((a) => a.name).join(", ") || artist,
        album: d.title, release_id: release, duration: t.length || 0, cover: `https://coverartarchive.org/release/${release}/front-250`, youtube_id: "",
      })), "Same album");
    } catch {}
  }
  for (const a of artist.split(/,|&/).map((x) => x.trim()).filter(Boolean).slice(0, 2)) add(await byArtist(a, 10), "Same artist");
  for (const f of favs) { if (!artist.toLowerCase().includes(f.toLowerCase())) add(await byArtist(f, 6), "Favourite artist"); }
  try { add((await getTrending()).slice(0, 8), "Trending today"); } catch {}
  const seen = new Set(); const tracks = [];
  for (const t of out) { const k = (t.name + t.artist).toLowerCase(); if (!seen.has(k)) { seen.add(k); tracks.push(t); } }
  const result = tracks.slice(0, 40);
  if (result.length) cache.set(key, result);
  return NextResponse.json({ tracks: result });
}
