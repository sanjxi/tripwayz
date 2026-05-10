import { z } from "zod";

export const travelStyles = [
  "RELAXED",
  "MODERATE",
  "PACKED",
  "LUXURY",
  "BUDGET",
] as const;
export const transportPrefs = [
  "WALKING",
  "PUBLIC",
  "CAR",
  "FLIGHT",
  "MIXED",
] as const;

export const tripFormSchema = z
  .object({
    title: z.string().min(1).max(200),
    /** Primary place / hub for the trip */
    destination: z.string().min(1).max(200),
    /** Where travelers depart from (home / airport city) */
    startingCity: z.string().max(200).optional().nullable(),
    /** Comma- or newline-separated cities along the route */
    stopsCities: z.string().max(2000).optional().nullable(),
    /** Must-see sights, neighborhoods, day-trip ideas */
    sightseeingNotes: z.string().max(5000).optional().nullable(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    budget: z.preprocess((val) => {
      if (val === "" || val === undefined || val === null) return undefined;
      const n = Number(val);
      return Number.isFinite(n) ? n : undefined;
    }, z.number().nonnegative().optional().nullable()),
    travelers: z.preprocess((val) => {
      const n = Number(val);
      return Number.isFinite(n) ? n : 1;
    }, z.coerce.number().int().min(1).max(50)),
    notes: z.string().max(5000).optional().nullable(),
    interests: z.array(z.string()).optional().default([]),
    travelStyle: z.enum(travelStyles),
    transportPref: z.enum(transportPrefs),
    foodPrefs: z.string().max(2000).optional().nullable(),
    coverImageUrl: z.string().max(2000).optional().nullable(),
    /** Set when creating from a curated package (hidden field). */
    packageTripId: z
      .preprocess(
        (v) =>
          v === "" || v === null || v === undefined ? undefined : v,
        z.string().min(1).optional(),
      ),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: "End date must be on or after start date",
    path: ["endDate"],
  });

export type TripFormInput = z.infer<typeof tripFormSchema>;
