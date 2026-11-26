"use client";

import { isSupabaseConfigured } from "./env";
import { createClient } from "./browser";

export async function ensureAnonymousSession(): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  if (data.session?.user.id) return data.session.user.id;
  const { data: signed, error } = await supabase.auth.signInAnonymously();
  if (error || !signed.session?.user.id) return null;
  return signed.session.user.id;
}
