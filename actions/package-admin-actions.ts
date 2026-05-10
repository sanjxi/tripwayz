"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guard";
import {
  normalizePackagePayload,
  packageAdminSchema,
} from "@/lib/validations/package-admin";
import { randomPlaceholderImageUrl } from "@/lib/random-image";

export async function createPackageTrip(input: unknown) {
  await requireAdmin();
  const parsed = packageAdminSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }
  const data = normalizePackagePayload(parsed.data);
  const exists = await prisma.packageTrip.findUnique({
    where: { slug: data.slug },
  });
  if (exists) {
    return { error: { slug: ["That URL slug is already in use"] } };
  }
  await prisma.packageTrip.create({ data });
  revalidatePath("/admin");
  revalidatePath("/admin/packages");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updatePackageTrip(id: string, input: unknown) {
  await requireAdmin();
  const parsed = packageAdminSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }
  const data = normalizePackagePayload(parsed.data);
  const current = await prisma.packageTrip.findUnique({ where: { id } });
  if (!current) return { error: { _form: ["Package not found"] } };
  if (data.slug !== current.slug) {
    const clash = await prisma.packageTrip.findUnique({
      where: { slug: data.slug },
    });
    if (clash) {
      return { error: { slug: ["That URL slug is already in use"] } };
    }
  }
  await prisma.packageTrip.update({ where: { id }, data });
  revalidatePath("/admin");
  revalidatePath("/admin/packages");
  revalidatePath(`/admin/packages/${id}/edit`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deletePackageTrip(id: string) {
  await requireAdmin();
  await prisma.packageTrip.delete({ where: { id } });
  revalidatePath("/admin");
  revalidatePath("/admin/packages");
  revalidatePath("/dashboard");
  return { success: true };
}

/** Server action: returns a fresh Picsum URL for the form (caller passes slug or title for seed). */
export async function getRandomPackageCoverUrl(seed: string) {
  await requireAdmin();
  return { url: randomPlaceholderImageUrl(seed) };
}
