import { NextResponse } from "next/server";
const cache = new Map();
export async function GET(req) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim();
  if (!q) return NextResponse.json({ cover: null });
  if (cache.has(q)) return NextResponse.json({ cover: cache.get(q) });
  try {
    const r = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=1`);
    const d = await r.json();
    const a = d.results?.[0]?.artworkUrl100;
    const cover = a ? a.replace("100x100bb", "300x300bb") : null;
    if (cover) cache.set(q, cover);
    return NextResponse.json({ cover });
  } catch { return NextResponse.json({ cover: null }); }
}
