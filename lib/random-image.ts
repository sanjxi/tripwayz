/** Deterministic “random” landscape from Picsum; stable for the same seed (e.g. package slug). */
export function randomPlaceholderImageUrl(seed: string, w = 800, h = 500) {
  const s = encodeURIComponent(seed.trim().slice(0, 120) || "tripwayz");
  return `https://picsum.photos/seed/${s}/${w}/${h}`;
}
