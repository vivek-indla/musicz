import { createClient } from "@supabase/supabase-js";
// Keep only the site address (https://xxxx.supabase.co), even if a path like /rest/v1/ was pasted by mistake
const clean = (u) => { try { return new URL((u || "").trim()).origin; } catch { return "http://localhost"; } };
export const supabase = createClient(clean(process.env.NEXT_PUBLIC_SUPABASE_URL), (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "anon").trim());
export async function getUser(){const{data}=await supabase.auth.getUser();return data?.user||null;}
