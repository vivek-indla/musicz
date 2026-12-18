"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { validEmail, validPassword, PW_HINT, friendlyAuthError } from "@/lib/validate";
import { SITE_URL } from "@/lib/config";
import songs from "@/data/moods.json";

const SUGGESTED = [...new Set(songs.map((s) => s.artist))].slice(0, 18);
const field = "w-full rounded-xl bg-card p-3 border-2 border-line";

export default function Login() {
  const r = useRouter();
  const [mode, setMode] = useState("login"); // login | signup | forgot
  const [f, setF] = useState({ name: "", email: "", pw: "", pw2: "" });
  const [favs, setFavs] = useState([]);
  const [custom, setCustom] = useState("");
  const [errs, setErrs] = useState({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggleFav = (a) => setFavs((x) => (x.includes(a) ? x.filter((y) => y !== a) : [...x, a]));
  const addCustom = () => { const a = custom.trim(); if (a && !favs.some((x) => x.toLowerCase() === a.toLowerCase())) setFavs([...favs, a]); setCustom(""); };

  const check = () => {
    const e = {};
    if (!validEmail(f.email)) e.email = "Enter a valid email address.";
    if (mode !== "forgot") {
      if (mode === "signup" && !validPassword(f.pw)) e.pw = PW_HINT;
      if (mode === "login" && !f.pw) e.pw = "Enter your password.";
    }
    if (mode === "signup") {
      if (f.name.trim().length < 2) e.name = "Enter your name (2+ characters).";
      if (f.pw !== f.pw2) e.pw2 = "Passwords don't match.";
      if (favs.length < 1) e.favs = "Pick at least one favourite artist. It tunes your queue.";
    }
    setErrs(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    setMsg(""); if (!check()) return; setBusy(true);
    const siteUrl = SITE_URL;
    const email = f.email.trim();
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password: f.pw });
        if (error) setErrs({ form: friendlyAuthError(error.message) }); else r.push("/");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password: f.pw,
          options: { data: { display_name: f.name.trim(), favourite_artists: favs }, emailRedirectTo: siteUrl + "/profile" } });
        if (error) setErrs({ form: friendlyAuthError(error.message) });
        else if (data.session) r.push("/profile");
        else setMsg("Account created. Check your inbox and click the confirmation link, then log in.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: siteUrl + "/reset-password" });
        if (error) setErrs({ form: friendlyAuthError(error.message) }); else setMsg("If that email has an account, a reset link is on its way.");
      }
    } catch { setErrs({ form: "Couldn't reach the server. Check your connection." }); }
    setBusy(false);
  };
  const Err = ({ k }) => (errs[k] ? <p className="text-red-500 text-sm mt-1" role="alert">{errs[k]}</p> : null);

  return (
    <div className="glass max-w-md mx-auto mt-10 p-6 space-y-3">
      <h1 className="text-2xl font-black">{mode === "login" ? "Log in" : mode === "signup" ? "Create your account" : "Reset password"}</h1>
      {mode === "signup" && <div><input className={field} placeholder="Your name" value={f.name} onChange={set("name")} autoComplete="name" /><Err k="name" /></div>}
      <div><input className={field} placeholder="Email" type="email" value={f.email} onChange={set("email")} autoComplete="email" /><Err k="email" /></div>
      {mode !== "forgot" && <div><input className={field} placeholder="Password" type="password" value={f.pw} onChange={set("pw")} autoComplete={mode === "login" ? "current-password" : "new-password"} onKeyDown={(e) => e.key === "Enter" && mode === "login" && submit()} />
        {mode === "signup" && !errs.pw && <p className="text-xs text-mute mt-1">{PW_HINT}</p>}<Err k="pw" /></div>}
      {mode === "signup" && <div><input className={field} placeholder="Confirm password" type="password" value={f.pw2} onChange={set("pw2")} autoComplete="new-password" /><Err k="pw2" /></div>}
      {mode === "signup" && <div>
        <p className="font-medium mb-2">Pick your favourite artists</p>
        <div className="flex flex-wrap gap-2">{[...new Set([...SUGGESTED, ...favs])].map((a) => (
          <button key={a} type="button" onClick={() => toggleFav(a)} className={`text-xs px-3 py-1 rounded-full border-2 border-line ${favs.includes(a) ? "bg-accent text-white" : "bg-card"}`}>{a}</button>))}</div>
        <div className="flex gap-2 mt-2"><input className={field} placeholder="Add another artist" value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addCustom()} /><button type="button" onClick={addCustom} className="px-4 rounded-xl border-2 border-line bg-card">Add</button></div>
        <Err k="favs" /></div>}
      <Err k="form" />
      {msg && <p className="text-sm p-3 rounded-xl bg-soft border-2 border-line" role="status">{msg}</p>}
      <button onClick={submit} disabled={busy} className="w-full bg-accent text-white rounded-xl py-3 font-medium border-2 border-line disabled:opacity-60">{busy ? "Please wait…" : mode === "login" ? "Log in" : mode === "signup" ? "Create account" : "Send reset link"}</button>
      <div className="flex justify-between text-sm text-mute">
        {mode === "login" ? <><button onClick={() => { setMode("signup"); setErrs({}); setMsg(""); }}>Create an account</button><button onClick={() => { setMode("forgot"); setErrs({}); setMsg(""); }}>Forgot password?</button></>
          : <button onClick={() => { setMode("login"); setErrs({}); setMsg(""); }}>Back to log in</button>}
      </div>
    </div>
  );
}
