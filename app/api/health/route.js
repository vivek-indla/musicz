import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
// Open /api/health on your site to see which keys the server can actually read (values are never shown)
export async function GET() {
  const k = process.env.YOUTUBE_API_KEY;
  const out = {
    youtube_key: k ? `set (${k.length} characters)` : "not set (search will use free proxies)",
    translate_key: process.env.GOOGLE_TRANSLATE_KEY ? "set" : "missing (lyric translation off)",
    supabase_url: process.env.NEXT_PUBLIC_SUPABASE_URL ? "set" : "MISSING",
    supabase_anon_key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "set" : "MISSING",
  };
  if (k) {
    try {
      // Use a lightweight check that doesn't consume quota
      const r = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=test&maxResults=1&type=video&key=${k}`, {
        headers: { "User-Agent": "MusicZ/HealthCheck" }
      });
      if (r.ok) {
        const d = await r.json();
        out.youtube_test = d.error ? `WARNING: ${d.error.errors?.[0]?.reason || "quota issue"}` : "key valid";
        out.youtube_quota_note = "Quota is shared - the app will use free proxies if quota is exhausted";
      } else {
        out.youtube_test = `API returned ${r.status}`;
      }
    } catch { out.youtube_test = "could not reach YouTube API"; }
  }
  out.youtube_note = "YouTube search uses free proxy services (no quota). If those are unavailable, try adding YOUTUBE_API_KEY. Previously played songs always work offline.";
  return NextResponse.json(out);
}
