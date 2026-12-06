import { NextResponse } from "next/server";
import { albumTracks } from "@/lib/itunes";
export async function GET(req) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id || !/^\d+$/.test(id)) return NextResponse.json({ album: null, tracks: [] }, { status: 400 });
  try { return NextResponse.json(await albumTracks(id)); }
  catch { return NextResponse.json({ album: null, tracks: [], error: true }, { status: 502 }); }
}
