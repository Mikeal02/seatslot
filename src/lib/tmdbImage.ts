/** Return a suitably sized TMDB image variant. Other image hosts are left untouched. */
export function tmdbImageUrl(
  url: string | null | undefined,
  size: "poster" | "backdrop" = "poster",
): string | undefined {
  if (!url) return undefined;
  if (!url.includes("image.tmdb.org/t/p/")) return url;
  return url.replace(
    /\/t\/p\/(?:w\d+|h\d+|original)\//,
    size === "poster" ? "/t/p/w342/" : "/t/p/w780/",
  );
}

export function tmdbOriginalImageUrl(url: string): string {
  if (!url.includes("image.tmdb.org/t/p/")) return url;
  return url.replace(/\/t\/p\/(?:w\d+|h\d+)\//, "/t/p/original/");
}

export function tmdbPosterSrcSet(url: string | null | undefined): string | undefined {
  if (!url?.includes("image.tmdb.org/t/p/")) return undefined;
  const medium = tmdbImageUrl(url, "poster");
  if (!medium) return undefined;
  const small = medium.replace("/w342/", "/w185/");
  return `${small} 185w, ${medium} 342w`;
}
