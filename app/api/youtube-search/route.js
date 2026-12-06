import { NextResponse } from "next/server";
const cache = new Map();
const iso = (s) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(s || ""); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
// Finds the full song video, not a 1-minute teaser: checks each candidate's real length against the song's known length
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const q = (sp.get("q") || "").trim(), dur = Number(sp.get("dur")) || 0, K = process.env.YOUTUBE_API_KEY;
  if (!q || !K) return NextResponse.json({ videoId: null });
  const ck = `${q}|${dur}`.toLowerCase();
  if (cache.has(ck)) return NextResponse.json({ videoId: cache.get(ck) });
  try {
    const d = await (await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(q)}&type=video&videoCategoryId=10&videoEmbeddable=true&maxResults=5&key=${K}`)).json();
    if (d.error) return NextResponse.json({ videoId: null, error: d.error.errors?.[0]?.reason || "error" });
    const ids = (d.items || []).map((i) => i.id?.videoId).filter(Boolean);
    if (!ids.length) return NextResponse.json({ videoId: null });
    let pick = ids[0];
    try {
      const v = await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=contentDetails,status&id=${ids.join(",")}&key=${K}`)).json();
      const cands = ids.map((id) => v.items?.find((x) => x.id === id)).filter((x) => x && x.status?.embeddable !== false).map((x) => ({ id: x.id, len: iso(x.contentDetails?.duration) }));
      const good = dur
        ? cands.find((c) => Math.abs(c.len - dur) <= Math.max(20, dur * 0.15)) || cands.filter((c) => c.len >= dur * 0.8).sort((a, b) => Math.abs(a.len - dur) - Math.abs(b.len - dur))[0]
        : cands.find((c) => c.len >= 150 && c.len <= 600) || cands.filter((c) => c.len >= 120).sort((a, b) => b.len - a.len)[0];
      pick = (good || cands[0])?.id || ids[0];
    } catch {}
    cache.set(ck, pick);
    return NextResponse.json({ videoId: pick });
  } catch { return NextResponse.json({ videoId: null, error: "network" }); }
}
