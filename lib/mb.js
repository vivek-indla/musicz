// Shared MusicBrainz helper: queued (1 req/sec), retries on 503/429, cached
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let queue = Promise.resolve();
let last = 0;
export const cache = new Map();
function throttled(fn) {
  const p = queue.then(async () => {
    const wait = 1100 - (Date.now() - last);
    if (wait > 0) await sleep(wait);
    last = Date.now();
    return fn();
  });
  queue = p.catch(() => {});
  return p;
}
export async function mb(url) {
  for (let i = 0; i < 3; i++) {
    const r = await throttled(() => fetch(url, { headers: { "User-Agent": "MusicZ/0.1 ( https://localhost:3000 )", Accept: "application/json" }, cache: "no-store" }));
    if (r.ok) return r.json();
    if (r.status !== 503 && r.status !== 429) throw new Error("status " + r.status);
    await sleep(1500);
  }
  throw new Error("rate_limited");
}
export function toTrack(t) {
  const rel = t.releases?.[0];
  return {
    track_id: t.id, name: t.title,
    artist: t["artist-credit"]?.map((a) => a.name).join(", ") || "Unknown",
    album: rel?.title || "", release_id: rel?.id || null, duration: t.length || 0,
    cover: rel ? `https://coverartarchive.org/release/${rel.id}/front-250` : null, youtube_id: "",
  };
}
export const recordingsByArtist = async (name, limit = 12) => {
  const q = name.replace(/["\\]/g, "");
  const d = await mb(`https://musicbrainz.org/ws/2/recording/?query=${encodeURIComponent(`artist:"${q}"`)}&fmt=json&limit=${limit}`);
  return (d.recordings || []).map(toTrack);
};
