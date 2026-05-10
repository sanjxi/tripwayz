"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guard";

export async function adminDeleteTrip(tripId: string) {
  const admin = await requireAdmin();
  await prisma.trip.delete({ where: { id: tripId } });
  await prisma.adminLog.create({
    data: {
      adminUserId: admin.id,
      action: "DELETE_TRIP",
      targetType: "Trip",
      targetId: tripId,
    },
  });
  revalidatePath("/admin");
  revalidatePath("/admin/trips");
  return { success: true };
}

export async function adminDeleteUser(userId: string) {
  const admin = await requireAdmin();
  if (userId === admin.id) return { error: "Cannot delete self" };
  await prisma.user.delete({ where: { id: userId } });
  await prisma.adminLog.create({
    data: {
      adminUserId: admin.id,
      action: "DELETE_USER",
      targetType: "User",
      targetId: userId,
    },
  });
  revalidatePath("/admin");
  revalidatePath("/admin/users");
  return { success: true };
}
