import { z } from "zod";
import { travelStyles, transportPrefs } from "@/lib/validations/trip";

export const packageAdminSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens"),
  title: z.string().min(1).max(200),
  destination: z.string().min(1).max(200),
  summary: z.string().min(1).max(4000),
  durationDays: z.coerce.number().int().min(1).max(365),
  suggestedBudget: z.preprocess((v) => {
    if (v === "" || v === undefined || v === null) return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  }, z.number().nonnegative().optional().nullable()),
  highlightsText: z.string().max(4000).optional().nullable(),
  interestsText: z.string().max(2000).optional().nullable(),
  travelStyle: z.enum(travelStyles),
  transportPref: z.enum(transportPrefs),
  coverImageUrl: z
    .union([z.string().url().max(2000), z.literal("")])
    .optional()
    .nullable(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  active: z.boolean().optional().default(true),
});

export type PackageAdminInput = z.infer<typeof packageAdminSchema>;

function splitLinesOrComma(s: string | null | undefined): string[] {
  if (!s?.trim()) return [];
  const parts = s
    .split(/[\n,]+/)
    .map((x) => x.trim())
    .filter(Boolean);
  return Array.from(new Set(parts)).slice(0, 30);
}

export function normalizePackagePayload(d: PackageAdminInput) {
  return {
    slug: d.slug,
    title: d.title.trim(),
    destination: d.destination.trim(),
    summary: d.summary.trim(),
    durationDays: d.durationDays,
    suggestedBudget: d.suggestedBudget ?? undefined,
    highlights: splitLinesOrComma(d.highlightsText),
    interests: splitLinesOrComma(d.interestsText),
    travelStyle: d.travelStyle,
    transportPref: d.transportPref,
    coverImageUrl: d.coverImageUrl?.trim() || undefined,
    sortOrder: d.sortOrder,
    active: d.active ?? true,
  };
}
