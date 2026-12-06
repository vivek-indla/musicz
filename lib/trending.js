// Today's most-played songs in India (Apple's official keyless chart feed), cached for 1 hour
let cache = { at: 0, tracks: [] };
export async function getTrending(country = "in") {
  if (cache.tracks.length && Date.now() - cache.at < 3600000) return cache.tracks;
  const r = await fetch(`https://rss.applemarketingtools.com/api/v2/${country}/music/most-played/25/songs.json`, { cache: "no-store" });
  if (!r.ok) throw new Error("trending " + r.status);
  const d = await r.json();
  const tracks = (d.feed?.results || []).map((x) => ({
    track_id: "it-" + x.id, name: x.name, artist: x.artistName, album: "", album_id: null, release_id: null, duration: 0,
    cover: x.artworkUrl100 ? x.artworkUrl100.replace("100x100bb", "300x300bb") : null, youtube_id: "",
    genre: x.genres?.[0]?.name || "", reason: "Trending today",
  }));
  if (tracks.length) cache = { at: Date.now(), tracks };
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
