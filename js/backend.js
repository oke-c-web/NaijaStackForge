/* ===== BACKEND: connects to Supabase. The URL and publishable key are meant to be public.
   Your data is protected by the security rules in 01-foundation.sql, not by hiding this key.
   NEVER put the secret / service_role key in this file. ===== */
const SB_URL="https://lpuudquvssdjcitknxzd.supabase.co";
const SB_KEY="sb_publishable_jKgUgcvCWquhcVm9U7YGMQ_H-XjlGvw";
let SB=null;
try{if(window.supabase)SB=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})}catch(e){SB=null}