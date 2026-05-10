/** Split user-entered city lists (comma, semicolon, or newline). */
export function splitCityList(input: string | null | undefined): string[] {
  if (!input?.trim()) return [];
  return input
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Ordered route: departure → stops → main destination (deduped, case-insensitive). */
export function mergeDestinationOrder(
  startingCity: string | null | undefined,
  stopsRaw: string | null | undefined,
  mainDestination: string,
): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (name: string) => {
    const t = name.trim();
    if (!t) return;
    const k = t.toLowerCase();
    if (seen.has(k)) return;
    seen.add(k);
    out.push(t);
  };
  if (startingCity?.trim()) add(startingCity);
  for (const s of splitCityList(stopsRaw)) add(s);
  if (mainDestination?.trim()) add(mainDestination);
  return out;
}

/** Inclusive day count between trip dates (same calendar day = 1). */
export function tripDaysInclusive(start: Date, end: Date): number {
  const s = new Date(start);
  const e = new Date(end);
  s.setHours(0, 0, 0, 0);
  e.setHours(0, 0, 0, 0);
  const diff = Math.round((e.getTime() - s.getTime()) / 86400000);
  return Math.max(1, diff + 1);
}

export type TripPlannerMetaFields = {
  startingCity?: string | null;
  stopsCities?: string | null;
  sightseeingNotes?: string | null;
};

export function parsePlannerMeta(json: unknown): TripPlannerMetaFields {
  if (!json || typeof json !== "object") return {};
  const o = json as Record<string, unknown>;
  return {
    startingCity: typeof o.startingCity === "string" ? o.startingCity : null,
    stopsCities: typeof o.stopsCities === "string" ? o.stopsCities : null,
    sightseeingNotes: typeof o.sightseeingNotes === "string" ? o.sightseeingNotes : null,
  };
}
