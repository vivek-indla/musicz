import Link from "next/link";
const PALETTE = ["#FFD66B", "#9FE8D8", "#FFA77A", "#FF9EB5", "#B7A6FF", "#E9E36B", "#8EC5FF", "#F4A6D7"];
export default function ArtistTile({ name, withNames = [], index = 0 }) {
  return (
    <Link href={`/artist?name=${encodeURIComponent(name)}`} className="w-40 sm:w-44 shrink-0 snap-start group block">
      <div className="aspect-square rounded-xl border-2 border-line p-3 flex flex-col justify-between text-[#111] transition group-hover:-translate-y-1 group-hover:shadow-[4px_4px_0_rgb(var(--line))]" style={{ background: PALETTE[index % PALETTE.length] }}>
        <span className="text-[10px] font-bold tracking-widest self-end">RADIO</span>
        <span className="text-xl font-black leading-tight break-words">{name}</span>
      </div>
      <p className="mt-2 text-xs text-mute line-clamp-2">{withNames.length ? `With ${withNames.join(", ")}` : "Songs and albums"}</p>
    </Link>
  );
}
