"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PageFade from "@/components/PageFade";
import SkeletonCard from "@/components/SkeletonCard";
import { supabase, getUser } from "@/lib/supabase";
import { MOOD_DEFS } from "@/lib/journey";

const day = (d) => new Date(d).toDateString();
function streak(rows) {
  const days = new Set(rows.map((r) => day(r.played_at)));
  let d = new Date(), n = 0;
  if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
  while (days.has(d.toDateString())) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export default function History() {
  const r = useRouter();
  const [rows, setRows] = useState(null);
  useEffect(() => {
    getUser().then(async (u) => {
      if (!u) return r.push("/login");
      const { data } = await supabase.from("mood_history").select("*").order("played_at", { ascending: false }).limit(200);
      setRows(data || []);
    });
  }, []);
  if (!rows) return <PageFade><div className="space-y-3">{[0, 1, 2].map((i) => <SkeletonCard key={i} />)}</div></PageFade>;
  const week = rows.filter((x) => Date.now() - new Date(x.played_at) < 7 * 864e5).length;
  const lifts = rows.filter((x) => x.feel_before && x.feel_after).map((x) => x.feel_after - x.feel_before);
  const best = lifts.length ? Math.max(...lifts) : 0;
  const langs = new Set(rows.map((x) => x.language).filter(Boolean)).size;
  const st = streak(rows);
  const badges = [
    ["🌱", "First journey", rows.length >= 1], ["🔥", "5 this week", week >= 5], ["🚀", "Lifted +3", best >= 3],
    ["📅", "3-day streak", st >= 3], ["🌍", "3 languages", langs >= 3], ["🏆", "25 journeys", rows.length >= 25],
  ];
  const name = (m) => MOOD_DEFS[m]?.label || m;
  return (
    <PageFade>
      <h1 className="text-3xl font-black mb-4">Your journeys</h1>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[["Total", rows.length], ["This week", week], ["Streak", `${st} day${st === 1 ? "" : "s"}`], ["Best lift", best > 0 ? `+${best}` : "-"]].map(([k, v]) => <div key={k} className="glass p-3"><p className="text-xs text-mute">{k}</p><p className="text-2xl font-black">{v}</p></div>)}
      </div>
      <h2 className="font-bold mb-2">Badges</h2>
      <div className="flex flex-wrap gap-2 mb-8">{badges.map(([e, l, on]) => <span key={l} className={`px-3 py-1 rounded-full border-2 border-line text-sm ${on ? "bg-accent text-white" : "bg-card text-mute opacity-60"}`}>{e} {l}</span>)}</div>
      <div className="space-y-3">
        {rows.map((x) => { const lift = x.feel_before && x.feel_after ? x.feel_after - x.feel_before : null; return (
          <div key={x.id} className="glass p-3 flex justify-between items-center gap-3" style={{ borderLeft: `10px solid ${MOOD_DEFS[x.target_mood]?.color || "#888780"}` }}>
            <div className="min-w-0"><p className="font-medium">{name(x.current_mood)} → {name(x.target_mood)}</p>
              <p className="text-xs text-mute">{new Date(x.played_at).toLocaleDateString()} · {x.songs_played}{x.songs_total ? `/${x.songs_total}` : ""} songs{x.language ? ` · ${x.language}` : ""}</p></div>
            {lift !== null && <span className="text-sm font-bold">{lift > 0 ? `+${lift}` : lift}</span>}
          </div>); })}
        {!rows.length && <p className="text-mute py-10 text-center">🎧 No journeys yet. Try a mood shuffle!</p>}
      </div>
    </PageFade>
  );
}
