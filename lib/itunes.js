// iTunes Search API: free, no key. Good coverage of Indian film music, albums and covers.
const cache = new Map();
const big = (u) => (u ? u.replace("100x100bb", "300x300bb") : null);
async function it(path, params) {
  const key = path + JSON.stringify(params);
  if (cache.has(key)) return cache.get(key);
  const r = await fetch(`https://itunes.apple.com/${path}?` + new URLSearchParams({ country: "IN", ...params }), { cache: "no-store" });
  if (!r.ok) throw new Error("itunes " + r.status);
  const res = (await r.json()).results || [];
  if (res.length) cache.set(key, res);
  return res;
}
// Infer language from genre field (iTunes genre contains language info for Indian films)
function inferLangFromGenre(genre) {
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

export const toTrack = (x) => {
  const lang = inferLangFromGenre(x.primaryGenreName);
  return {
    track_id: "it-" + x.trackId, name: x.trackName, artist: x.artistName,
    album: x.collectionName || "", album_id: x.collectionId || null, release_id: null,
    duration: x.trackTimeMillis || 0, cover: big(x.artworkUrl100), youtube_id: "",
    genre: x.primaryGenreName || "", lang, year: (x.releaseDate || "").slice(0, 4), album_artist: x.collectionArtistName || "",
  };
};
export const toAlbum = (x) => ({
  album_id: x.collectionId, name: x.collectionName, artist: x.artistName, cover: big(x.artworkUrl100),
  genre: x.primaryGenreName || "", year: (x.releaseDate || "").slice(0, 4), count: x.trackCount || 0,
});
export const searchSongs = async (term, limit = 50) =>
  (await it("search", { term, entity: "song", media: "music", limit })).filter((x) => x.kind === "song" && x.trackName).map(toTrack);
export const searchAlbums = async (term, limit = 8) =>
  (await it("search", { term, entity: "album", media: "music", limit })).filter((x) => x.collectionName).map(toAlbum);
export const albumTracks = async (id) => {
  const res = await it("lookup", { id, entity: "song" });
  const a = res.find((x) => x.wrapperType === "collection");
  return { album: a ? toAlbum(a) : null, tracks: res.filter((x) => x.wrapperType === "track" && x.kind === "song").map(toTrack) };
};
export const artistSongs = async (name, limit = 10) =>
  (await it("search", { term: name, entity: "song", attribute: "artistTerm", limit })).filter((x) => x.kind === "song").map(toTrack);
export const LANGS = {
  telugu: ["telugu"], tamil: ["tamil"], hindi: ["hindi", "bollywood"], kannada: ["kannada"], malayalam: ["malayalam"],
  punjabi: ["punjabi"], bengali: ["bengali"], marathi: ["marathi"], gujarati: ["gujarati"], bhojpuri: ["bhojpuri"],
  english: ["pop", "rock", "hip-hop", "rap", "alternative", "r&b", "soul", "dance", "electronic", "singer", "country", "indie"],
};

export const artistAlbums = async (name, limit = 16) =>
  (await it("search", { term: name, entity: "album", attribute: "artistTerm", limit })).filter((x) => x.collectionName).map(toAlbum);
