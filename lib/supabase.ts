import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase client — Phase 3.
 *
 * This platform has its OWN dedicated Supabase project (never shared
 * with any other project). The URL and anon key below are the public
 * client values: they are safe to ship in browser code because every
 * table is protected by Row Level Security — the anon key can only
 * ever read admin-approved jobs and verified companies, and a signed-in
 * user can only touch their own rows. Environment variables override
 * these defaults when set (see .env.local / Vercel settings).
 */
const FALLBACK_SUPABASE_URL = "https://zzsnjnznrtaeuljgrzxp.supabase.co";
const FALLBACK_SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6c25qbnpucnRhZXVsamdyenhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNzQyNzMsImV4cCI6MjExMTg1MDI3M30.cKa2OIxgQUVAL5YZFwhvO72JXgiA7BupC-UUC2yGrLs";

export const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_SUPABASE_URL;
export const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || FALLBACK_SUPABASE_ANON_KEY;

let client: SupabaseClient | undefined;

/**
 * The shared Supabase client. In the browser it carries the signed-in
 * user's session (used by the login/register forms and the header);
 * on the server it acts as the anonymous role, so public reads are
 * exactly what Row Level Security allows an anonymous visitor to see.
 */
export function getSupabase(): SupabaseClient {
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return client;
}
