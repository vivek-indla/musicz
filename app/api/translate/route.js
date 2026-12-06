import { NextResponse } from "next/server";
// Translates lyric lines to English with Google Cloud Translation (needs GOOGLE_TRANSLATE_KEY)
const cache = new Map();
export async function POST(req) {
  const key = process.env.GOOGLE_TRANSLATE_KEY;
  if (!key) return NextResponse.json({ error: "no_key" }, { status: 501 });
  let lines;
  try { ({ lines } = await req.json()); } catch { return NextResponse.json({ error: "bad_request" }, { status: 400 }); }
  if (!Array.isArray(lines) || !lines.length || lines.length > 400) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const clean = lines.map((l) => String(l).slice(0, 300));
  if (clean.join("").length > 12000) return NextResponse.json({ error: "too_long" }, { status: 413 });
  const ck = clean.join("\n");
  if (cache.has(ck)) return NextResponse.json(cache.get(ck));
  const out = []; let source = "";
  try {
    for (let i = 0; i < clean.length; i += 100) {
      const chunk = clean.slice(i, i + 100);
      const r = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${key}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: chunk.map((c) => c.trim() || " "), target: "en", format: "text" }),
      });
      if (!r.ok) return NextResponse.json({ error: "translate_failed" }, { status: 502 });
      const d = await r.json();
      (d.data?.translations || []).forEach((t, j) => {
        const has = chunk[j].trim();
        out.push(has ? t.translatedText : "");
        if (!source && has && t.detectedSourceLanguage) source = t.detectedSourceLanguage;
      });
    }
  } catch { return NextResponse.json({ error: "network" }, { status: 502 }); }
  const result = { lines: out, source };
  cache.set(ck, result);
  return NextResponse.json(result);
}
