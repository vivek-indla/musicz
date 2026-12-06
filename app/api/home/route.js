import { NextResponse } from "next/server";
import { getTrending, getTrendingAlbums } from "@/lib/trending";
import { artistSongs, albumTracks } from "@/lib/itunes";
const split = (s) => (s || "").split(/,|&/).map((x) => x.trim()).filter(Boolean);
function radios(tracks, seed) {
  const co = {}, order = [];
  tracks.forEach((t) => { const ns = split(t.artist); ns.forEach((a) => { if (!order.includes(a)) order.push(a); (co[a] ||= new Set()); ns.forEach((b) => b !== a && co[a].add(b)); }); });
  return [...new Set([...seed, ...order])].slice(0, 8).map((name) => ({ name, with: [...(co[name] || [])].slice(0, 3) }));
}
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const list = (k) => (sp.get(k) || "").split("|").map((x) => x.trim()).filter(Boolean);
  const taste = list("taste").slice(0, 3), favs = list("favs").slice(0, 3);
  const albumId = list("albums").find((x) => /^\d+$/.test(x));
  const seeds = [...new Set([...taste, ...favs])].slice(0, 3);
  const [trending, albums, forYou, fromAlbum] = await Promise.all([
    getTrending().catch(() => []), getTrendingAlbums().catch(() => []),
    Promise.all(seeds.map(async (artist) => ({ artist, tracks: (await artistSongs(artist, 12).catch(() => [])).slice(0, 10) }))),
    albumId ? albumTracks(albumId).catch(() => null) : null,
  ]);
  return NextResponse.json({
    trending: trending.slice(0, 20), albums: albums.slice(0, 15), radio: radios(trending, seeds),
    forYou: forYou.filter((r) => r.tracks.length),
    fromAlbum: fromAlbum?.tracks?.length ? { album: fromAlbum.album, tracks: fromAlbum.tracks.slice(0, 12) } : null,
  });
}
