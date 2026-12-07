import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
// Open /api/health on your site to see which keys the server can actually read (values are never shown)
export async function GET() {
  const k = process.env.YOUTUBE_API_KEY;
  const out = {
    youtube_key: k ? `set (${k.length} characters)` : "MISSING - add YOUTUBE_API_KEY on the server and redeploy",
    translate_key: process.env.GOOGLE_TRANSLATE_KEY ? "set" : "missing (lyric translation off)",
    supabase_url: process.env.NEXT_PUBLIC_SUPABASE_URL ? "set" : "MISSING",
    supabase_anon_key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "set" : "MISSING",
  };
  if (k) {
    try {
      const d = await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=id&id=dQw4w9WgXcQ&key=${k}`)).json();
      out.youtube_test = d.error ? `FAILED: ${d.error.errors?.[0]?.reason || "error"}` : "ok - the key works and quota is available";
      if (d.error) out.youtube_message = d.error.message;
    } catch { out.youtube_test = "could not reach YouTube"; }
  }
  return NextResponse.json(out);
}
