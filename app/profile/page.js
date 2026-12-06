"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PageFade from "@/components/PageFade";
import { supabase, getUser } from "@/lib/supabase";
import { validPassword, PW_HINT, friendlyAuthError } from "@/lib/validate";

const field = "w-full rounded-xl bg-card p-3 border-2 border-line";
const btn = "bg-accent text-white rounded-xl px-4 py-2 border-2 border-line";

export default function Profile() {
  const r = useRouter();
  const [user, setUser] = useState(null);
  const [favs, setFavs] = useState([]);
  const [artist, setArtist] = useState("");
  const [name, setName] = useState("");
  const [pw, setPw] = useState({ a: "", b: "" });
  const [note, setNote] = useState({});
  const say = (k, text, bad = false) => setNote((n) => ({ ...n, [k]: { text, bad } }));
  const Note = ({ k }) => note[k] ? <p className={`text-sm mt-1 ${note[k].bad ? "text-red-500" : "text-mute"}`} role="status">{note[k].text}</p> : null;

  const loadFavs = async () => {
    const { data } = await supabase.from("user_favourites").select("id,artist_name").order("added_at");
    setFavs(data || []); window.dispatchEvent(new Event("favs-changed")); return data || [];
  };
  useEffect(() => {
    getUser().then(async (u) => {
      if (!u) return r.push("/login");
      setUser(u); setName(u.user_metadata?.display_name || "");
      const existing = await loadFavs();
      // artists chosen at sign-up (saved in metadata until the email was confirmed)
      const pending = u.user_metadata?.favourite_artists;
      if (Array.isArray(pending) && pending.length && existing.length === 0) {
        await supabase.from("user_favourites").insert(pending.map((a) => ({ user_id: u.id, artist_name: a })));
        await supabase.auth.updateUser({ data: { favourite_artists: null } });
        loadFavs();
      }
    });
  }, []);

  const add = async () => {
    const a = artist.trim(); if (!a) return;
    if (favs.some((f) => f.artist_name.toLowerCase() === a.toLowerCase())) return say("fav", "Already in your list.", true);
    const { error } = await supabase.from("user_favourites").insert({ user_id: user.id, artist_name: a });
    if (error) say("fav", "Couldn't add that artist. Try again.", true); else { setArtist(""); say("fav", ""); loadFavs(); }
  };
  const del = async (id) => { await supabase.from("user_favourites").delete().eq("id", id); loadFavs(); };
  const saveName = async () => {
    if (name.trim().length < 2) return say("name", "Name needs 2+ characters.", true);
    const { error } = await supabase.auth.updateUser({ data: { display_name: name.trim() } });
    say("name", error ? friendlyAuthError(error.message) : "Name saved.", !!error);
  };
  const savePw = async () => {
    if (!validPassword(pw.a)) return say("pw", PW_HINT, true);
    if (pw.a !== pw.b) return say("pw", "Passwords don't match.", true);
    const { error } = await supabase.auth.updateUser({ password: pw.a });
    if (error) say("pw", friendlyAuthError(error.message), true); else { setPw({ a: "", b: "" }); say("pw", "Password updated."); }
  };
  const out = async () => { await supabase.auth.signOut(); r.push("/login"); };

  if (!user) return null;
  return (
    <PageFade>
      <h1 className="text-3xl font-black mb-1">Profile</h1>
      <p className="text-mute mb-6">{user.email} · {user.email_confirmed_at ? "email verified" : "email not verified"}</p>
      <div className="grid gap-4 lg:grid-cols-2 max-w-4xl">
        <section className="glass p-4 space-y-2"><h2 className="font-bold">Your name</h2>
          <input className={field} value={name} onChange={(e) => setName(e.target.value)} />
          <button onClick={saveName} className={btn}>Save name</button><Note k="name" /></section>
        <section className="glass p-4 space-y-2"><h2 className="font-bold">Change password</h2>
          <input type="password" className={field} placeholder="New password" value={pw.a} onChange={(e) => setPw({ ...pw, a: e.target.value })} autoComplete="new-password" />
          <input type="password" className={field} placeholder="Confirm new password" value={pw.b} onChange={(e) => setPw({ ...pw, b: e.target.value })} autoComplete="new-password" />
          <button onClick={savePw} className={btn}>Update password</button><Note k="pw" /></section>
        <section className="glass p-4 space-y-3 lg:col-span-2"><h2 className="font-bold">Favourite artists</h2>
          <p className="text-sm text-mute">Your queue and mood shuffles lean toward these artists.</p>
          <div className="flex gap-2"><input value={artist} onChange={(e) => setArtist(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="Add an artist" className={field} /><button onClick={add} className={btn}>Add</button></div>
          <Note k="fav" />
          <div className="flex flex-wrap gap-2">{favs.map((f) => <span key={f.id} className="px-3 py-1 flex gap-2 text-sm rounded-full border-2 border-line bg-card">{f.artist_name}<button onClick={() => del(f.id)} aria-label={`Remove ${f.artist_name}`}>✕</button></span>)}
            {!favs.length && <p className="text-mute">🎤 No artists yet. Add a few to tune your queue.</p>}</div></section>
      </div>
      <button onClick={out} className="mt-8 rounded-xl px-4 py-2 border-2 border-line bg-card">Log out</button>
    </PageFade>
  );
}
