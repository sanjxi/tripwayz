"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";

const noteSchema = z.object({
  tripId: z.string(),
  dayDate: z.coerce.date(),
  body: z.string().min(1).max(10000),
  mood: z.string().max(80).optional().nullable(),
  imageUrls: z.array(z.string().max(2000)).max(12).optional(),
});

export async function saveNote(input: unknown) {
  const user = await requireUser();
  const parsed = noteSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors };
  const d = parsed.data;
  const trip = await prisma.trip.findFirst({
    where: { id: d.tripId, ownerId: user.id },
  });
  if (!trip) return { error: "Not found" };

  const existing = await prisma.note.findFirst({
    where: { tripId: d.tripId, dayDate: d.dayDate },
  });
  if (existing) {
    await prisma.note.update({
      where: { id: existing.id },
      data: {
        body: d.body,
        mood: d.mood ?? undefined,
        imageUrls: d.imageUrls ?? [],
      },
    });
  } else {
    await prisma.note.create({
      data: {
        tripId: d.tripId,
        dayDate: d.dayDate,
        body: d.body,
        mood: d.mood ?? undefined,
        imageUrls: d.imageUrls ?? [],
      },
    });
  }
  revalidatePath(`/trips/${d.tripId}/notes`);
  return { success: true };
}

export async function deleteNote(id: string, tripId: string) {
  const user = await requireUser();
  const n = await prisma.note.findFirst({
    where: { id, trip: { ownerId: user.id } },
  });
  if (!n) return { error: "Not found" };
  await prisma.note.delete({ where: { id } });
  revalidatePath(`/trips/${tripId}/notes`);
  return { success: true };
}
