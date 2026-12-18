// Listening history (this browser) -> taste profile used for the home page and the queue
const KEY = "musicz:history";
const split = (s) => (s || "").split(/,|&| feat\.? | ft\.? /i).map((x) => x.trim()).filter(Boolean);
export function getHistory() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } }
export function recordPlay(t, options = null) {
  try {
    // Support both old-style arc parameter and new options object
    let arc = null, skipHistory = false, source = 'history';
    if (typeof options === 'object' && options !== null) {
      // New style options object (may contain arc spread properties)
      arc = options.arc || options; // can be arc object or false
      // Check for journey mode: either options.arc.journey or options.journey (from arc spread)
      if ((options.arc && options.arc.journey) || options.journey) {
        return; // Don't record journey tracks
      }
      if (arc === false) arc = null; // normalize
      skipHistory = !!(options.skipHistory);
      source = options.source || 'history';
    } else {
      // Old style: options is arc (truthy with journey = don't record)
      arc = options;
      if (arc && arc.journey) return;
    }

    if (skipHistory) return;

    const h = getHistory(); if (h[0]?.track_id === t.track_id) return;
    h.unshift({ track_id: t.track_id, name: t.name, artist: t.artist, album: t.album || "", album_id: t.album_id || null, album_artist: t.album_artist || "", cover: t.cover || null, genre: t.genre || "", duration: t.duration || 0, source });
    localStorage.setItem(KEY, JSON.stringify(h.slice(0, 150)));
    // Notify listeners that history has been updated
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event('musicz:history-updated'));
    }
  } catch {}
}

export function removeFromHistory(trackId) {
  try {
    const h = getHistory();
    const filtered = h.filter((t) => t.track_id !== trackId);
    localStorage.setItem(KEY, JSON.stringify(filtered));
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event('musicz:history-updated'));
    }
  } catch {}
}
const top = (c, n) => Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]);
// singers and music directors (album artist) you play most; recent plays count double
export function tasteArtists(n = 3) {
  const c = {};
  getHistory().slice(0, 100).forEach((t, i) => { const w = i < 20 ? 2 : 1; [...split(t.artist), ...split(t.album_artist)].forEach((a) => (c[a] = (c[a] || 0) + w)); });
  return top(c, n);
}
export function tasteAlbumIds(n = 1) {
  const c = {};
  getHistory().slice(0, 100).forEach((t) => { if (t.album_id) c[t.album_id] = (c[t.album_id] || 0) + 1; });
  return top(c, n);
}
export function recent(n = 12) { const seen = new Set(); return getHistory().filter((t) => !seen.has(t.track_id) && seen.add(t.track_id)).slice(0, n); }
export function recentAlbums(n = 12) {
  const seen = new Set();
  return getHistory().filter((t) => t.album_id && !seen.has(t.album_id) && seen.add(t.album_id)).slice(0, n).map((t) => ({ album_id: t.album_id, name: t.album, artist: t.album_artist || t.artist, cover: t.cover, year: "" }));
}
