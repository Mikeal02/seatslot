import { supabase } from "@/integrations/supabase/client";
import { isUuid } from "@/lib/movieImport";

const cache = new Set<string>();

/**
 * Warm up the network and image caches for a movie detail page
 * so navigation feels instantaneous. Safe to call repeatedly.
 */
export function prefetchMovie(
  id: string,
  posterUrl?: string | null,
  backdropUrl?: string | null,
) {
  if (!id || cache.has(id)) return;
  cache.add(id);

  // Poster elements load their right-sized variants on demand. Avoid fetching
  // full-size artwork just because a pointer passed over a card.

  // Warm Supabase row cache (fire-and-forget)
  try {
    const q = supabase.from("movies").select("*");
    if (isUuid(id)) {
      q.eq("id", id)
        .single()
        .then(() => {});
    } else if (!isNaN(Number(id))) {
      q.eq("tmdb_id", Number(id))
        .maybeSingle()
        .then(() => {});
    }
  } catch {
    // ignore
  }
}
