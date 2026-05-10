"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";
import { ActivityType } from "@prisma/client";

const activitySchema = z.object({
  tripId: z.string().min(1),
  title: z.string().min(1).max(200),
  type: z.nativeEnum(ActivityType).default(ActivityType.OTHER),
  dayIndex: z.coerce.number().int().min(0).default(0),
  notes: z.string().max(2000).optional().nullable(),
  cost: z.coerce.number().nonnegative().optional().nullable(),
});

export async function createActivity(input: unknown) {
  const user = await requireUser();
  const parsed = activitySchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }
  const d = parsed.data;
  const trip = await prisma.trip.findFirst({
    where: { id: d.tripId, ownerId: user.id },
  });
  if (!trip) return { error: { _form: ["Trip not found"] } };

  const maxOrder = await prisma.activity.aggregate({
    where: { tripId: d.tripId, dayIndex: d.dayIndex },
    _max: { order: true },
  });
  const order = (maxOrder._max.order ?? -1) + 1;

  await prisma.activity.create({
    data: {
      tripId: d.tripId,
      title: d.title,
      type: d.type,
      dayIndex: d.dayIndex,
      notes: d.notes ?? undefined,
      cost: d.cost ?? undefined,
      order,
    },
  });
  revalidatePath(`/trips/${d.tripId}/itinerary`);
  return { success: true };
}

const reorderSchema = z.object({
  tripId: z.string(),
  orderedIds: z.array(z.string()),
});

export async function reorderActivities(input: unknown) {
  const user = await requireUser();
  const parsed = reorderSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid" };
  const { tripId, orderedIds } = parsed.data;
  const trip = await prisma.trip.findFirst({
    where: { id: tripId, ownerId: user.id },
  });
  if (!trip) return { error: "Not found" };

  const valid = await prisma.activity.count({
    where: { tripId, id: { in: orderedIds } },
  });
  if (valid !== orderedIds.length) return { error: "Invalid activity set" };

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.activity.update({
        where: { id },
        data: { order: index },
      }),
    ),
  );
  revalidatePath(`/trips/${tripId}/itinerary`);
  return { success: true };
}

export async function deleteActivity(activityId: string, tripId: string) {
  const user = await requireUser();
  const act = await prisma.activity.findFirst({
    where: { id: activityId, trip: { ownerId: user.id } },
  });
  if (!act) return { error: "Not found" };
  await prisma.activity.delete({ where: { id: activityId } });
  revalidatePath(`/trips/${tripId}/itinerary`);
  return { success: true };
}
