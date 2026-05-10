"use server";

import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";

/** Records interest in a curated package (counts toward admin analytics). */
export async function registerPackageInterest(slug: string) {
  const user = await requireUser();
  const pkg = await prisma.packageTrip.findFirst({
    where: { slug, active: true },
  });
  if (!pkg) return { ok: false as const };

  await prisma.packageSelection.upsert({
    where: {
      userId_packageTripId: {
        userId: user.id,
        packageTripId: pkg.id,
      },
    },
    create: { userId: user.id, packageTripId: pkg.id },
    update: {},
  });

  return { ok: true as const };
}
