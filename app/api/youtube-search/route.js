import { NextResponse } from "next/server";

const cache = new Map();
const iso = (s) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(s || ""); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
const norm = (s) => (s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
const STOP = new Set(["the", "a", "an", "of", "from", "feat", "ft", "official", "video", "audio", "lyrical", "song", "songs", "full"]);
const toks = (s) => norm(s).split(" ").filter((w) => w && !STOP.has(w));
const cleanTitle = (t) => (t || "").replace(/\(.*?\)|\[.*?\]/g, " ").replace(/\s[-–—]\s.*$/, " ").replace(/\s+/g, " ").trim();
const BAD = /\b(cover|karaoke|reaction|remix|live|slowed|reverb|8d|nightcore|instrumental|teaser|trailer|status|shorts|mashup)\b/;

// Score function for ranking videos
function score(v, title, artist, dur) {
  const vt = norm(v.title || ""), ch = norm(v.author || ""), words = new Set(vt.split(" "));
  const tt = toks(title), hit = tt.length ? tt.filter((w) => words.has(w) || (w.length >= 5 && vt.includes(w))).length / tt.length : 0;
  const aHit = toks(artist).slice(0, 2).some((w) => words.has(w) || ch.includes(w));
  const len = iso(v.duration || "");
  const durOk = !dur || Math.abs(len - dur) <= Math.max(25, dur * 0.2);
  const bad = BAD.test(vt) && !BAD.test(norm(title));
  return { id: v.id, hit, aHit, durOk, len, sc: hit * 5 + (aHit ? 2 : 0) + (durOk ? 2 : 0) - (bad ? 3 : 0) - (len && len < 90 ? 4 : 0) };
}

// Use a free YouTube search proxy service
async function searchYouTube(query) {
  // Try multiple free endpoints in case one is down
  const endpoints = [
    // yts-api is a popular free YouTube search API
    `https://yts-api.vercel.app/api/v2/search?query=${encodeURIComponent(query)}`,
    // Alternative free endpoints
    `https://api.ytdl-org.com/v1/search/videos?q=${encodeURIComponent(query)}`,
  ];

  for (const url of endpoints) {
    try {
      const r = await fetch(url, {
        headers: { "User-Agent": "MusicZ/1.0" },
        cache: "no-store"
      });

      if (r.ok) {
        const data = await r.json();
        if (url.includes('ytdl-org')) {
          if (data?.data?.length) {
            return data.data.map(item => ({
              id: item?.videoId || item?.id?.videoId,
              title: item?.title,
              author: item?.author || item?.channel || item?.snippet?.channelTitle,
              duration: item?.durationSeconds || item?.duration || iso(item?.contentDetails?.duration || ""),
              embeddable: true
            }));
          }
        } else {
          if (data?.items?.length) {
            return data.items.map(item => ({
              id: item.id.videoId,
              title: item.snippet?.title,
              author: item.snippet?.channelTitle,
              duration: iso(item.contentDetails?.duration || ""),
              embeddable: true
            }));
          }
        }
      }
    } catch {}
  }

  // Fallback: Use the old YouTube Data API if key is available
  if (process.env.YOUTUBE_API_KEY) {
    try {
      const r = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=10&q=${encodeURIComponent(query)}&type=video&videoEmbeddable=true&key=${process.env.YOUTUBE_API_KEY}`);
      if (r.ok) {
        const data = await r.json();
        if (!data.error && data.items?.length) {
          return data.items.map(item => ({
            id: item.id.videoId,
            title: item.snippet?.title,
            author: item.snippet?.channelTitle,
            duration: 0, // Will need to fetch separately
            embeddable: true
          }));
        }
      }
    } catch {}
  }

  return [];
}

// Get video duration from YouTube page HTML
async function getVideoDetails(videoId) {
  try {
    const html = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
      },
      cache: "no-store"
    }).then(r => r.text());

    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/);
    const durMatch = html.match(/"approxDurationSec":(\d+)/);

    return {
      id: videoId,
      title: titleMatch ? titleMatch[1].replace(/ - YouTube$/, "") : "",
      duration: durMatch ? parseInt(durMatch[1]) : 0
    };
  } catch {
    return { id: videoId, title: "", duration: 0 };
  }
}

// Main search using different strategies
async function findVideos(title, artist, dur) {
  const queries = [
    `${title} ${artist} official video`.trim(),
    `${title} ${artist} full song`.trim(),
    `${artist} ${title} song`.trim(),
    `${title} ${artist}`.trim(),
    `${title} song`.trim(),
    `${artist} song`.trim(),
  ];

  const allResults = [];

  for (const q of queries) {
    if (allResults.length >= 15) break;

    try {
      const results = await searchYouTube(q);
      for (const r of results) {
        if (allResults.length >= 15) break;
        if (r?.id && !allResults.some(v => v.id === r.id)) {
          allResults.push(r);
        }
      }
    } catch {}
  }

  return allResults;
}

// Picks the video that is really this song (title + artist + length must fit)
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const rawTitle = (sp.get("title") || sp.get("q") || "").trim();
  const artist = (sp.get("artist") || "").trim();
  const dur = Number(sp.get("dur")) || 0;

  if (!rawTitle) return NextResponse.json({ videoId: null });

  const title = cleanTitle(rawTitle) || rawTitle;
  const first = artist.split(/,|&/)[0].trim();
  const ck = `${title}|${first}|${dur}`.toLowerCase();

  if (cache.has(ck)) return NextResponse.json(cache.get(ck));

  try {
    // Find video candidates
    const candidates = await findVideos(title, artist, dur);

    if (!candidates.length) {
      return NextResponse.json({ videoId: null, error: "nomatch" });
    }

    // Get details for duration matching
    const detailedCandidates = [];
    for (const c of candidates) {
      if (detailedCandidates.length >= 10) break;
      if (!c.duration && c.id) {
        const details = await getVideoDetails(c.id);
        c.duration = details.duration;
        c.title = details.title;
      }
      detailedCandidates.push(c);
    }

    // Score and rank candidates
    let all = detailedCandidates.map(v => score(v, title, artist, dur));

    // Filter and sort
    let good = all.filter((c) => c.hit >= 0.6 && c.durOk).sort((a, b) => b.sc - a.sc).slice(0, 4);

    if (!good.length) {
      good = all.filter((c) => c.hit >= 0.5).sort((a, b) => b.sc - a.sc).slice(0, 4);
    }

    if (!good.length) {
      good = all.filter((c) => c.aHit || c.hit >= 0.34).sort((a, b) => b.sc - a.sc).slice(0, 4);
    }

    if (!good.length) {
      good = all.sort((a, b) => b.sc - a.sc).slice(0, 4);
    }

    // Deduplicate
    const seen = new Set();
    const list = good.filter((c) => !seen.has(c.id) && seen.add(c.id));

    if (!list.length) {
      return NextResponse.json({ videoId: null, error: "nomatch" });
    }

    const out = { videoId: list[0].id, alts: list.slice(1).map((c) => c.id) };
    cache.set(ck, out);
    return NextResponse.json(out);

  } catch (e) {
    return NextResponse.json({ videoId: null, error: e.message || "network" });
  }
}