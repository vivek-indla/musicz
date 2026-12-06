"use client";
export default function MoodArc({ queueIndex, total, colors }) {
  const pct = total ? ((queueIndex + 1) / total) * 100 : 0;
  const bg = colors?.length > 1 ? `linear-gradient(90deg,${colors.join(",")})` : "linear-gradient(90deg,#6c5ce7,#a29bfe,#eab308,#6b7280)";
  return <div className="h-1.5 w-full bg-soft" role="progressbar" aria-valuenow={Math.round(pct)}>
    <div className="h-full transition-all duration-700" style={{ width: pct + "%", background: bg, backgroundSize: `${(100 / Math.max(pct, 1)) * 100}% 100%` }} />
  </div>;
}
