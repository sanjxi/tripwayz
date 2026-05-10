"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";

const schema = z.object({
  placeName: z.string().min(1).max(200),
});

export async function addWishlistItem(input: unknown) {
  const user = await requireUser();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors };
  await prisma.wishlistItem.create({
    data: { userId: user.id, placeName: parsed.data.placeName },
  });
  revalidatePath("/wishlist");
  return { success: true };
}

export async function removeWishlistItem(id: string) {
  const user = await requireUser();
  await prisma.wishlistItem.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/wishlist");
  return { success: true };
}

export async function addHistoryEntry(destination: string, tripId?: string) {
  const user = await requireUser();
  await prisma.travelHistoryEntry.create({
    data: {
      userId: user.id,
      destination,
      tripId: tripId ?? undefined,
    },
  });
  revalidatePath("/history");
  return { success: true };
}
