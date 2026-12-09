import { NextResponse } from "next/server";

const cache = new Map();
const iso = (s) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(s || ""); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
const norm = (s) => (s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
const STOP = new Set(["the", "a", "an", "of", "from", "feat", "ft", "official", "video", "audio", "lyrical", "song", "songs", "full"]);
const toks = (s) => norm(s).split(" ").filter((w) => w && !STOP.has(w));
const cleanTitle = (t) => (t || "").replace(/\(.*?\)|\[.*?\]/g, " ").replace(/\s[-–—]\s.*$/, " ").replace(/\s+/g, " ").trim();
const BAD = /\b(cover|karaoke|reaction|remix|live|slowed|reverb|8d|nightcore|instrumental|teaser|trailer|status|shorts|mashup)\b/;

// Language-specific keywords to boost in scoring
const LANG_KEYWORDS = {
  telugu: ["telugu", "tollywood", "tgt", "trailer", "teaser", "sillu", "movie", "soundtrack"],
  tamil: ["tamil", "tamilnadu", "tollywood", "sj", "select", "audio", "song", "single"],
  malayalam: ["malayalam", "kollywood", "mollywood", "movie", "soundtrack", "audio"],
  kannada: ["kannada", "kannadiga", "kollywood", "movie", "audio", "song"],
  punjabi: ["punjabi", "punjabi song", "pd", "movie", "audio", "lyrics"],
  hindi: ["hindi", "bollywood", "bol", "bhindi", "bhojpuri", "movie", "audio"],
  english: ["official video", "lyrics", "music video", "song", "single"]
};

// Score function for ranking videos
function score(v, title, artist, dur, lang, album) {
  const vt = norm(v.title || ""), ch = norm(v.author || ""), words = new Set(vt.split(" "));
  const tt = toks(title), hit = tt.length ? tt.filter((w) => words.has(w) || (w.length >= 5 && vt.includes(w))).length / tt.length : 0;
  const aHit = toks(artist).slice(0, 2).some((w) => words.has(w) || ch.includes(w));
  const len = iso(v.duration || "");
  // Strong penalty for very short videos (YouTube Shorts, incorrect metadata, etc.)
  // Songs are typically 60+ seconds, anything shorter is likely wrong content
  const shortPenalty = len && len < 45 ? -20 : (len && len < 60 ? -10 : 0);
  // Duration must be within 20% of expected (or within 25 seconds), unless expected duration is unknown
  const durOk = !dur || (len === 0) || (len >= 45 && Math.abs(len - dur) <= Math.max(25, dur * 0.2));

  // Language matching - prefer videos with language keywords
  let langScore = 0;
  if (lang && LANG_KEYWORDS[lang]) {
    const langKW = LANG_KEYWORDS[lang];
    const hasLang = langKW.some(kw => vt.includes(kw) || ch.includes(kw));
    if (hasLang) langScore = 2;
  }

  // Album/context matching
  let albumScore = 0;
  if (album) {
    const albumNorm = norm(album);
    if (albumNorm && (vt.includes(albumNorm) || ch.includes(albumNorm))) {
      albumScore = 1.5;
    }
  }

  const bad = BAD.test(vt) && !BAD.test(norm(title));
  return { id: v.id, hit, aHit, durOk, len, sc: hit * 5 + (aHit ? 2 : 0) + (durOk ? 2 : 0) - (bad ? 3 : 0) - shortPenalty + langScore + albumScore };
}

// Use a free YouTube search proxy service or direct search
async function searchYouTube(query) {
  // Try multiple free endpoints in case one is down
  const proxies = [
    // yts-api is a popular free YouTube search API
    {
      url: `https://yts-api.vercel.app/api/v2/search?query=${encodeURIComponent(query)}`,
      parse: (data) => data?.items?.map?.(item => ({
        id: item.id.videoId,
        title: item.snippet?.title,
        author: item.snippet?.channelTitle,
        duration: iso(item.contentDetails?.duration || ""),
        embeddable: true
      }))
    },
    // Alternative: ytdl-org API
    {
      url: `https://api.ytdl-org.com/v1/search/videos?q=${encodeURIComponent(query)}`,
      parse: (data) => data?.data?.map?.(item => ({
        id: item?.videoId || item?.id?.videoId,
        title: item?.title,
        author: item?.author || item?.channel || item?.snippet?.channelTitle,
        duration: item?.durationSeconds || item?.duration || iso(item?.contentDetails?.duration || ""),
        embeddable: true
      }))
    },
    // Alternative: YouTube Data API v3 with key if available
    {
      url: (process.env.YOUTUBE_API_KEY) ? `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=15&q=${encodeURIComponent(query)}&type=video&videoEmbeddable=true&key=${process.env.YOUTUBE_API_KEY}` : null,
      enabled: () => !!process.env.YOUTUBE_API_KEY,
      parse: (data) => (!data?.error && data?.items?.length) ? data.items.map(item => ({
        id: item.id.videoId,
        title: item.snippet?.title,
        author: item.snippet?.channelTitle,
        duration: 0, // Will need to fetch separately
        embeddable: true
      })) : null
    }
  ];

  for (const p of proxies) {
    if (!p.url || !p.enabled?.()) continue;
    try {
      const r = await fetch(p.url, {
        headers: { "User-Agent": "MusicZ/1.0" },
        cache: "no-store"
      });

      if (r.ok) {
        const data = await r.json();
        const result = p.parse(data);
        if (result?.length) return result;
      }
    } catch {}
  }

  // Last resort: Direct YouTube page scraping for titles
  return await scrapeYouTube(query);
}

// Scrape YouTube search results directly as last resort
async function scrapeYouTube(query) {
  try {
    const html = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      },
      cache: "no-store"
    }).then(r => r.text());

    // Extract video IDs from search results
    const videoIds = [
  ...new Set(
    (html.match(/"videoId":"([^"]+)"/g) || []).map(
      m => m.match(/"videoId":"([^"]+)"/)[1]
    )
  )
].slice(0, 15);

    if (!videoIds.length) return [];

    const results = [];
    for (const id of videoIds) {
      try {
        const pageHtml = await fetch(`https://www.youtube.com/watch?v=${id}`, {
          headers: { "User-Agent": "Mozilla/5.0" },
          cache: "no-store"
        }).then(r => r.text());

        const titleMatch = pageHtml.match(/<title[^>]*>([^<]*)<\/title>/);
        const authorMatch = pageHtml.match(/"author"\s*:\s*"([^"]+)"/);
        const durMatch = pageHtml.match(/"approxDurationSec"\s*:\s*(\d+)/);

        if (titleMatch) {
          results.push({
            id,
            title: titleMatch[1].replace(/ - YouTube$/, ""),
            author: authorMatch?.[1] || "",
            duration: durMatch ? parseInt(durMatch[1]) : 0,
            embeddable: true
          });
        }
        if (results.length >= 10) break;
      } catch {}
    }
    return results;
  } catch {
    return [];
  }
}

// Get video duration from YouTube Data API (preferred)
async function getVideoDetailsFromAPI(videoId) {
  if (!process.env.YOUTUBE_API_KEY) return null;
  try {
    const url = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&snippet&id=${videoId}&key=${process.env.YOUTUBE_API_KEY}`;
    const r = await fetch(url, { cache: "no-store" });
    if (r.ok) {
      const data = await r.json();
      const item = data?.items?.[0];
      if (item) {
        return {
          id: videoId,
          title: item.snippet?.title || "",
          author: item.snippet?.channelTitle || "",
          duration: iso(item.contentDetails?.duration || ""),
          embeddable: true
        };
      }
    }
  } catch {}
  return null;
}

// Get video duration from YouTube page HTML (fallback)
async function getVideoDetails(videoId) {
  // Try API first
  const fromAPI = await getVideoDetailsFromAPI(videoId);
  if (fromAPI) return fromAPI;

  try {
    const html = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
      },
      cache: "no-store"
    }).then(r => r.text());

    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/);
    const authorMatch = html.match(/"author"\s*:\s*"([^"]+)"/);

    // Try multiple ways to get duration - YouTube changes their HTML format frequently
    let durMatch = html.match(/"approxDurationSec"\s*:\s*(\d+)/);
    if (!durMatch) {
      // Try microformat json format (watch time display)
      durMatch = html.match(/"millis":\s*(\d+)/);  // Milliseconds
      if (durMatch) {
        const millis = parseInt(durMatch[1]);
        return {
          id: videoId,
          title: titleMatch ? titleMatch[1].replace(/ - YouTube$/, "") : "",
          author: authorMatch?.[1] || "",
          duration: Math.round(millis / 1000),
          embeddable: true
        };
      }
      // Try duration in microformat
      durMatch = html.match(/"duration"\s*:\s*"(\d+)"/);
    }
    if (!durMatch) {
      // Try contentDetails in player response
      durMatch = html.match(/"durationSeconds"\s*:\s*(\d+)/);
    }
    if (!durMatch) {
      // Try simple number without key name
      durMatch = html.match(/"duration"\s*:\s*(\d+)/);
    }
    if (!durMatch) {
      // Look for the duration in the page - format like "duration":"295" or "295"
      durMatch = html.match(/"lengthSeconds"\s*:\s*"?(\d+)"?/);
    }

    return {
      id: videoId,
      title: titleMatch ? titleMatch[1].replace(/ - YouTube$/, "") : "",
      author: authorMatch?.[1] || "",
      duration: durMatch ? parseInt(durMatch[1]) : 0,
      embeddable: true
    };
  } catch {
    return { id: videoId, title: "", duration: 0, embeddable: true };
  }
}

// Main search using different strategies with language/album context
async function findVideos(title, artist, dur, lang, album) {
  const queries = [
    // Best: include album and language context
    album ? `${title} ${album} ${artist} ${lang || ""} song`.trim() : null,
    // Language-specific search
    lang ? `${title} ${artist} ${lang} song`.trim() : null,
    // Standard searches
    `${title} ${artist} official video`.trim(),
    `${title} ${artist} full song`.trim(),
    `${artist} ${title} song`.trim(),
    `${title} ${artist}`.trim(),
    // Album-only search (for album playback)
    album ? `${title} from ${album}`.trim() : null,
    // Just the title with artist
    `${title} ${artist}`.trim(),
  ].filter(Boolean);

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
  const lang = (sp.get("lang") || "").toLowerCase().trim();
  const album = (sp.get("album") || "").trim();

  if (!rawTitle) return NextResponse.json({ videoId: null });

  const title = cleanTitle(rawTitle) || rawTitle;
  const first = artist.split(/,|&/)[0].trim();
  // Include language and album in cache key for better matching
  const ck = `${title}|${first}|${dur}|${lang}|${album}`.toLowerCase();

  if (cache.has(ck)) return NextResponse.json(cache.get(ck));

  try {
    // Find video candidates with language/album context
    const candidates = await findVideos(title, artist, dur, lang, album);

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
        c.author = details.author;
      }
      detailedCandidates.push(c);
    }

    // Score and rank candidates with language/album context
    let all = detailedCandidates.map(v => score(v, title, artist, dur, lang, album));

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

    // Prioritize results with language keywords in title/author if language was specified
    if (lang && LANG_KEYWORDS[lang]) {
      const langKW = LANG_KEYWORDS[lang];
      const langMatches = good.filter(c => {
        const title = c.title || "";
        const author = c.author || "";
        return langKW.some(kw => title.toLowerCase().includes(kw) || author.toLowerCase().includes(kw));
      });
      if (langMatches.length) {
        good = langMatches.sort((a, b) => b.sc - a.sc).slice(0, 4);
      }
    }

    // Deduplicate
    const seen = new Set();
    let list = good.filter((c) => !seen.has(c.id) && seen.add(c.id));

    // Filter out very short videos (likely Shorts, clips, or wrong content)
    // A proper song should be at least 45 seconds and at most 15 minutes
    // Note: len=0 means we couldn't determine duration (proxy API missing), allow it through
    const MIN_DURATION = 45;
    const MAX_DURATION = 900; // 15 minutes
    list = list.filter((c) => (c.len === 0 || (c.len >= MIN_DURATION && c.len <= MAX_DURATION)));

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