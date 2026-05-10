"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";
import { ExpenseCategory } from "@prisma/client";

const expenseSchema = z.object({
  tripId: z.string().min(1),
  category: z.nativeEnum(ExpenseCategory),
  amount: z.coerce.number().nonnegative(),
  currency: z.string().min(1).max(8).default("USD"),
  memo: z.string().max(500).optional().nullable(),
  date: z.coerce.date().optional(),
});

export async function createExpense(input: unknown) {
  const user = await requireUser();
  const parsed = expenseSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }
  const d = parsed.data;
  const trip = await prisma.trip.findFirst({
    where: { id: d.tripId, ownerId: user.id },
  });
  if (!trip) return { error: { _form: ["Trip not found"] } };

  await prisma.expense.create({
    data: {
      tripId: d.tripId,
      category: d.category,
      amount: d.amount,
      currency: d.currency,
      memo: d.memo ?? undefined,
      date: d.date ?? new Date(),
    },
  });
  revalidatePath(`/trips/${d.tripId}/budget`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteExpense(expenseId: string, tripId: string) {
  const user = await requireUser();
  const exp = await prisma.expense.findFirst({
    where: { id: expenseId, trip: { ownerId: user.id } },
  });
  if (!exp) return { error: "Not found" };
  await prisma.expense.delete({ where: { id: expenseId } });
  revalidatePath(`/trips/${tripId}/budget`);
  return { success: true };
}
