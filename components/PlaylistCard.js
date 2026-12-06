export default function PlaylistCard({name,count,onDelete}){
  return <div className="glass p-4 flex justify-between items-center"><div><p className="font-medium">{name}</p><p className="text-sm text-mute">{count} tracks</p></div>
  {onDelete&&<button onClick={onDelete} className="text-mute text-sm" aria-label={`Delete ${name}`}>Delete</button>}</div>;
}
