import Link from "next/link";
export default function AlbumCard({ album }) {
  return (
    <Link href={`/album/${album.album_id}`} className="w-40 sm:w-44 shrink-0 snap-start group block">
      <div className="aspect-square rounded-xl border-2 border-line overflow-hidden bg-soft transition group-hover:-translate-y-1 group-hover:shadow-[4px_4px_0_rgb(var(--line))]">{album.cover && <img src={album.cover} alt="" loading="lazy" className="w-full h-full object-cover" />}</div>
      <p className="mt-2 text-sm font-medium line-clamp-2">{album.name}</p>
      <p className="text-xs text-mute truncate">{[album.artist, album.year].filter(Boolean).join(" · ")}</p>
    </Link>
  );
}
