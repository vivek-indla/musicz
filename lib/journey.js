export const MOOD_DEFS = {
  sad:{label:"Sad",color:"#6366f1",tag:"sad",keywords:["sad songs","heartbreak"]},
  angry:{label:"Angry",color:"#b91c1c",tag:"angry",keywords:["angry","rage"]},
  bored:{label:"Bored",color:"#6b7280",tag:"bored",keywords:["chill","feel good"]},
  happy:{label:"Happy",color:"#378ADD",tag:"happy",keywords:["happy","party"]},
  overwhelmed:{label:"Overwhelmed",color:"#a855f7",tag:"overwhelmed",keywords:["relax","peaceful"]},
  energetic:{label:"Energetic",color:"#E24B4A",tag:"energetic",keywords:["dance","mass beats"]},
  calm:{label:"Calm",color:"#1D9E75",tag:"calm",keywords:["melody","soothing"]},
  nostalgic:{label:"Nostalgic",color:"#BA7517",tag:"nostalgic",keywords:["evergreen hits","old classics"]},
  intense:{label:"Intense",color:"#dc2626",tag:"intense",keywords:["intense","action"]},
  confident:{label:"Confident",color:"#8b5cf6",tag:"confident",keywords:["anthem","swag"]},
  study:{label:"Study",color:"#14b8a6",tag:"calm",keywords:["focus instrumental","lofi"]},
  workout:{label:"Workout",color:"#f97316",tag:"energetic",keywords:["workout","gym"]},
  sleep:{label:"Sleep",color:"#1e3a8a",tag:"calm",keywords:["sleep","lullaby"]},
  "feel good":{label:"Feel Good",color:"#a855f7",tag:"feelgood",keywords:["feel good","upbeat","positive"]},
  love:{label:"Love",color:"#ec4899",tag:"love",keywords:["love","romance","heart"]},
  peace:{label:"Peace",color:"#34d399",tag:"peace",keywords:["peace","serene","zen"]},
  joy:{label:"Joy",color:"#fbbf24",tag:"joy",keywords:["joy","celebration","uplifting"]},
};
const rgb = (h) => {
  if (!h) return [0, 0, 0];
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) || 0);
};
export const mixColor = (from, to, w) => {
  const a = rgb(from), b = rgb(to);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * (w || 0))).join(",")})`;
};
// w = how much of the TARGET mood each song carries (0..1)
export function journeyWeights(n, style = "roundtrip", speed = "balanced") {
  const hold = { gentle: 0.4, balanced: 0.25, quick: 0.1 }[speed] ?? 0.25;
  return Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0 : i / (n - 1);
    if (style === "lift") return t <= hold ? 0 : (t - hold) / (1 - hold);
    return t <= hold ? 1 : 1 - (t - hold) / (1 - hold);
  });
}
export function timeSuggestion() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return { to: "energetic", text: "Good morning. Start the day with energy?" };
  if (h >= 11 && h < 16) return { to: "study", text: "Afternoon focus. Want a study journey?" };
  if (h >= 16 && h < 22) return { to: "happy", text: "Evening. Lift your mood?" };
  return { to: "sleep", text: "Late night. Wind down toward sleep?" };
}
