export const MOODS={sad:"#6366f1",angry:"#ef4444",bored:"#6b7280",happy:"#378ADD",overwhelmed:"#8b5cf6","feel good":"#a855f7",love:"#ec4899",peace:"#34d399",joy:"#fbbf24"};
export const TARGET={sad:"energetic",angry:"calm",bored:"nostalgic",happy:"intense",overwhelmed:"confident","feel good":"energetic",love:"joy",peace:"calm",joy:"happy"};
export const GENRE_DEFAULT={rock:"energetic","lo-fi":"calm",bollywood:"happy","hip-hop":"intense",acoustic:"nostalgic",edm:"energetic"};
const shuffle=a=>[...a].sort(()=>Math.random()-0.5);
// 10-song arc: 1-3 target, 4-6 blend, 7-10 return to original
export function buildArc(songs,current,favs){
  const target=TARGET[current];
  const fav=s=>!favs.length||favs.some(f=>f.toLowerCase()===s.artist.toLowerCase());
  const t=shuffle(songs.filter(s=>s.mood_tags.includes(target)&&fav(s)));
  const tAll=shuffle(songs.filter(s=>s.mood_tags.includes(target)));
  const o=shuffle(songs.filter(s=>s.mood_tags.includes(current)));
  const used=new Set(),take=(pool,n,fallback=[])=>{const out=[];for(const s of [...pool,...fallback]){if(out.length>=n)break;if(!used.has(s.track_id)){used.add(s.track_id);out.push(s);}}return out;};
  const a=take(t,3,tAll);
  const b=shuffle([...take(t,2,tAll),...take(o,1)]);
  const c=take(o,4,[...tAll]);
  return [...a,...b,...c].map((s,i)=>({...s,phase:i<3?0:i<6?1:2}));
}
export const fmt=ms=>{const s=Math.round(ms/1000);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");};

// Card colors: calm=green, happy=blue, adrenaline (energetic/intense/angry)=red
const ORDER=[["calm","#1D9E75","Calm"],["happy","#378ADD","Happy"],["energetic","#E24B4A","Adrenaline"],["intense","#E24B4A","Adrenaline"],["sad","#6366f1","Sad"],["nostalgic","#BA7517","Nostalgic"],["confident","#8b5cf6","Confident"],["angry","#E24B4A","Adrenaline"],["bored","#888780","Chill"],["overwhelmed","#888780","Heavy"],["feel good","#a855f7","Feel Good"],["love","#ec4899","Love"],["peace","#34d399","Peace"],["joy","#fbbf24","Joy"]];
export function moodInfo(tags){
  if(tags) for(const [t,color,label] of ORDER) if(tags.includes(t)) return {color,label};
  return {color:"#888780",label:null};
}

// Instant local queue from moods.json: same singer, then favourite artists
export function relatedLocal(track, favs, songs) {
  const names = (track.artist || "").toLowerCase().split(", ");
  const f = favs.map((x) => x.toLowerCase());
  const same = songs.filter((s) => s.track_id !== track.track_id && names.includes(s.artist.toLowerCase())).map((s) => ({ ...s, reason: "Same artist" }));
  const fav = songs.filter((s) => s.track_id !== track.track_id && f.includes(s.artist.toLowerCase()) && !names.includes(s.artist.toLowerCase())).map((s) => ({ ...s, reason: "Favourite artist" }));
  return [...same, ...fav];
}
export const dedupe = (list) => { const seen = new Set(); return list.filter((t) => { const k = (t.name + t.artist).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); };
