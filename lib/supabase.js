import { createClient } from "@supabase/supabase-js";
export const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL||"http://localhost", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"anon");
export async function getUser(){const{data}=await supabase.auth.getUser();return data?.user||null;}
