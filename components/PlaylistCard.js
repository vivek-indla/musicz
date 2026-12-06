import Link from "next/link";
export default function PlaylistCard({ id, name, count, onDelete }) {
  return (
    <div className="glass p-4 flex justify-between items-center gap-3">
      <Link href={`/playlist/${id}`} className="min-w-0 flex-1"><p className="font-medium truncate">{name}</p><p className="text-sm text-mute">{count} tracks</p></Link>
      {onDelete && <button onClick={onDelete} className="text-mute text-sm" aria-label={`Delete ${name}`}>Delete</button>}
    </div>
  );
}
