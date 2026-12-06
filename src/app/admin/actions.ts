"use server";

import { createClient } from "@supabase/supabase-js";
import { updateTag } from "next/cache";

/**
 * Makes the store show an admin's changes straight away instead of within the
 * hour. Checks the caller is an admin first, using their own sign-in. Returns
 * false if it could not, in which case the store catches up within the hour.
 */
export async function refreshCatalogue(accessToken: string): Promise<boolean> {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error || isAdmin !== true) return false;
  updateTag("outfits");
  return true;
}
