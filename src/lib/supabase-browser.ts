"use client";

import { createClient } from "@supabase/supabase-js";

/**
 * Signed-in client for the admin page. Row level security decides what the
 * signed-in user may change, so this key is safe in the browser.
 */
export const supabaseBrowser = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: true, detectSessionInUrl: true } },
);

export const PHOTO_BUCKET = "products";
