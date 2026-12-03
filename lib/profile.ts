import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

export type UserRole = "candidate" | "employer";

/**
 * Make sure a public.profiles row exists for this auth user.
 *
 * Registration stores the full name and role in the auth user's
 * metadata. When email confirmation is switched on, signUp returns no
 * session, and the profiles insert policy (auth.uid() = id) means the
 * row can only be created once the user is actually signed in — so
 * this runs right after registration when a session exists, and again
 * after every login, where it is a no-op if the row is already there.
 * Best effort: a failure here never blocks signing in; the next login
 * simply tries again.
 */
export async function ensureProfile(user: User): Promise<void> {
  const supabase = getSupabase();
  const { data } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();
  if (data) return;

  const meta = (user.user_metadata ?? {}) as {
    full_name?: string;
    role?: string;
  };
  const role: UserRole = meta.role === "employer" ? "employer" : "candidate";
  const fullName = meta.full_name?.trim() || user.email?.split("@")[0] || "";

  await supabase
    .from("profiles")
    .insert({ id: user.id, role, full_name: fullName });
}
