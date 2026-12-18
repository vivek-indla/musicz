import { NextResponse } from "next/server";
import { getTrending, getTrendingAlbums } from "@/lib/trending";
import { artistSongs, albumTracks, LANGS, searchSongs } from "@/lib/itunes";
import { recent, tasteArtists, tasteAlbumIds } from "@/lib/taste";
import { supabase, getUser } from "@/lib/supabase";
import { MOOD_DEFS } from "@/lib/journey";

const split = (s) => (s || "").split(/,|&/).map((x) => x.trim()).filter(Boolean);

// Infer language from iTunes genre
function inferLang(genre) {
  const g = (genre || "").toLowerCase();
  if (g.includes("telugu") || g.includes("tollywood") || g.includes("tgt")) return "telugu";
  if (g.includes("tamil") || g.includes("tamilnadu")) return "tamil";
  if (g.includes("malayalam") || g.includes("kollywood") || g.includes("mallu")) return "malayalam";
  if (g.includes("kannada") || g.includes("kannadiga")) return "kannada";
  if (g.includes("punjabi") || g.includes("punjabi songs")) return "punjabi";
  if (g.includes("hindi") || g.includes("bollywood") || g.includes("indian pop")) return "hindi";
  if (g.includes("bengali") || g.includes("bangla")) return "bengali";
  if (g.includes("marathi")) return "marathi";
  if (g.includes("gujarati")) return "gujarati";
  if (g.includes("bhojpuri")) return "bhojpuri";
  return "english"; // default
}

function radios(tracks, seed) {
  const co = {}, order = [];
  tracks.forEach((t) => { const ns = split(t.artist); ns.forEach((a) => { if (!order.includes(a)) order.push(a); (co[a] ||= new Set()); ns.forEach((b) => b !== a && co[a].add(b)); }); });
  return [...new Set([...seed, ...order])].slice(0, 8).map((name) => ({ name, with: [...(co[name] || [])].slice(0, 3) }));
}

// Filter songs by language preference
function filterByLanguage(tracks, langs) {
  if (!langs || !langs.length) return tracks;
  return tracks.filter((t) => {
    const trackLang = inferLang(t.genre || t.primaryGenreName);
    return langs.includes(trackLang) || langs.includes("english");
  });
}

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const list = (k) => (sp.get(k) || "").split("|").map((x) => x.trim()).filter(Boolean);
  const langParams = list("langs");

  const taste = list("taste").slice(0, 3), favs = list("favs").slice(0, 3);
  const albumId = list("albums").find((x) => /^\d+$/.test(x));
  const seeds = [...new Set([...taste, ...favs])].slice(0, 3);

  // If langs param is provided (from client), use it directly for filtering
  const userLangs = langParams.length ? langParams : [];

  const [trendingRaw, albums, forYou, fromAlbum] = await Promise.all([
    getTrending().catch(() => []), getTrendingAlbums().catch(() => []),
    Promise.all(seeds.map(async (artist) => ({ artist, tracks: (await artistSongs(artist, 12).catch(() => [])).slice(0, 10) }))),
    albumId ? albumTracks(albumId).catch(() => null) : null,
  ]);

  // Filter trending by user's language preferences
  let trending = [];
  if (userLangs.length) {
    trending = filterByLanguage(trendingRaw, userLangs);
    // Deduplicate by track_id
    const seen = new Set();
    trending = trending.filter((t) => {
      if (seen.has(t.track_id)) return false;
      seen.add(t.track_id);
      return true;
    });
    if (trending.length < 10) {
      // If we don't have enough language-matched trending, add more generic ones
      const moreFiltered = filterByLanguage(trendingRaw.slice(trending.length), userLangs);
      for (const t of moreFiltered) {
        if (!seen.has(t.track_id)) {
          seen.add(t.track_id);
          trending.push(t);
        }
        if (trending.length >= 20) break;
      }
    }
  } else {
    trending = trendingRaw;
  }
  trending = trending.slice(0, 20);

  // Fetch user's mood history for "Your Mood Swings" row
  let moodHistory = { data: [] };
  let moodSwings = [];
  let moodSwingsSongs = [];
  try {
    const u = await getUser();
    if (u) {
      const { data: history } = await supabase.from("mood_history").select("current_mood, target_mood, language, played_at").eq("user_id", u.id).order("played_at", { ascending: false }).limit(10);
      if (history && history.length) {
        // Build mood swings data
        for (const h of history) {
          if (h.language && MOOD_DEFS[h.current_mood] && MOOD_DEFS[h.target_mood]) {
            const langs = h.language.split(",").map(l => l.trim()).filter(Boolean);
            moodSwings.push({
              from: h.current_mood,
              to: h.target_mood,
              language: h.language,
              played_at: h.played_at,
              langs: langs
            });
          }
        }

        // Get songs for mood swings
        const firstSwings = moodSwings.slice(0, 3);
        for (const swing of firstSwings) {
          // Use mood keywords to search for songs
          const moodInfo = MOOD_DEFS[swing.from];
          const keywords = moodInfo?.keywords || [swing.from];
          const langStr = swing.language;
          const searchTerm = `${keywords[0]} ${langStr} songs`;
          const tracks = await searchSongs(searchTerm, 6).catch(() => []);
          moodSwingsSongs.push(...tracks.slice(0, 4).map(t => ({
            ...t,
            mood_label: `${MOOD_DEFS[swing.from]?.label || swing.from} → ${MOOD_DEFS[swing.to]?.label || swing.to}`,
            language: langStr
          })));
        }
      }
    }
  } catch {}

  // If no mood swings from user history, try to show a sample for demo/testing
  if (moodSwingsSongs.length === 0 && trending.length > 0) {
    // Create sample mood swings from trending songs with language info
    // Use Tamil and Telugu trending songs as samples
    const langSamples = ["tamil", "telugu", "hindi"];
    for (const lang of langSamples) {
      const langTrack = trending.filter(t => inferLang(t.genre || "") === lang)[0];
      if (langTrack && moodSwingsSongs.length < 4) {
        moodSwingsSongs.push({
          ...langTrack,
          mood_label: `Happy → Calm`,
          language: lang
        });
      }
    }
  }

  return NextResponse.json({
    trending: trending,
    albums: albums.slice(0, 15),
    radio: radios(trending, seeds),
    forYou: forYou.filter((r) => r.tracks.length),
    fromAlbum: fromAlbum?.tracks?.length ? { album: fromAlbum.album, tracks: fromAlbum.tracks.slice(0, 12) } : null,
    moodSwings: moodSwings.slice(0, 3), // Show up to 3 mood swings
    moodSwingsSongs: moodSwingsSongs.slice(0, 12),
  });
}