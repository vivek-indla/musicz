import { NextResponse } from "next/server";
import { artistSongs, artistAlbums } from "@/lib/itunes";
export async function GET(req) {
  const name = (new URL(req.url).searchParams.get("name") || "").trim().slice(0, 80);
  if (!name) return NextResponse.json({ songs: [], albums: [] }, { status: 400 });
  const [songs, albums] = await Promise.all([artistSongs(name, 30).catch(() => []), artistAlbums(name, 16).catch(() => [])]);
  return NextResponse.json({ songs, albums });
}
