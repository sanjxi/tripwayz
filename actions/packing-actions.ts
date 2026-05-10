"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";

const itemSchema = z.object({
  tripId: z.string(),
  category: z.string().min(1).max(80),
  label: z.string().min(1).max(200),
});

export async function addPackingItem(input: unknown) {
  const user = await requireUser();
  const parsed = itemSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors };
  const d = parsed.data;
  const trip = await prisma.trip.findFirst({
    where: { id: d.tripId, ownerId: user.id },
  });
  if (!trip) return { error: "Not found" };
  const maxOrder = await prisma.packingItem.aggregate({
    where: { tripId: d.tripId },
    _max: { order: true },
  });
  await prisma.packingItem.create({
    data: {
      tripId: d.tripId,
      category: d.category,
      label: d.label,
      order: (maxOrder._max.order ?? -1) + 1,
    },
  });
  revalidatePath(`/trips/${d.tripId}/packing`);
  return { success: true };
}

export async function togglePackingItem(id: string, tripId: string) {
  const user = await requireUser();
  const item = await prisma.packingItem.findFirst({
    where: { id, trip: { ownerId: user.id } },
  });
  if (!item) return { error: "Not found" };
  await prisma.packingItem.update({
    where: { id },
    data: { done: !item.done },
  });
  revalidatePath(`/trips/${tripId}/packing`);
  return { success: true };
}

export async function deletePackingItem(id: string, tripId: string) {
  const user = await requireUser();
  const item = await prisma.packingItem.findFirst({
    where: { id, trip: { ownerId: user.id } },
  });
  if (!item) return { error: "Not found" };
  await prisma.packingItem.delete({ where: { id } });
  revalidatePath(`/trips/${tripId}/packing`);
  return { success: true };
}
