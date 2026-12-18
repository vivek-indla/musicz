// Today's most-played songs in India (Apple's official keyless chart feed), cached for 1 hour
let cache = { at: 0, tracks: [], date: "" };
export async function getTrending(country = "in") {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  if (cache.tracks.length && Date.now() - cache.at < 3600000 && cache.date === today) return cache.tracks;

  const r = await fetch(`https://rss.applemarketingtools.com/api/v2/${country}/music/most-played/25/songs.json`, { cache: "no-store" });
  if (!r.ok) throw new Error("trending " + r.status);
  const d = await r.json();
  const tracks = (d.feed?.results || []).map((x) => ({
    track_id: "it-" + x.id, name: x.name, artist: x.artistName, album: "", album_id: null, release_id: null, duration: 0,
    cover: x.artworkUrl100 ? x.artworkUrl100.replace("100x100bb", "300x300bb") : null, youtube_id: "",
    genre: x.genres?.[0]?.name || "", reason: "Trending today",
  }));

  // Add daily variation by rotating the order based on the day of month
  if (tracks.length) {
    const dayRotation = parseInt(today.split('-')[2]) % tracks.length;
    const rotated = [...tracks.slice(dayRotation), ...tracks.slice(0, dayRotation)];
    cache = { at: Date.now(), tracks: rotated, date: today };
  }
  return tracks;
}

let acache = { at: 0, albums: [] };
export async function getTrendingAlbums(country = "in") {
  if (acache.albums.length && Date.now() - acache.at < 3600000) return acache.albums;
  const r = await fetch(`https://rss.applemarketingtools.com/api/v2/${country}/music/most-played/20/albums.json`, { cache: "no-store" });
  if (!r.ok) throw new Error("albums " + r.status);
  const d = await r.json();
  const albums = (d.feed?.results || []).map((x) => ({ album_id: x.id, name: x.name, artist: x.artistName, year: (x.releaseDate || "").slice(0, 4), genre: x.genres?.[0]?.name || "", cover: x.artworkUrl100 ? x.artworkUrl100.replace("100x100bb", "300x300bb") : null }));
  if (albums.length) acache = { at: Date.now(), albums };
  return albums;
}
