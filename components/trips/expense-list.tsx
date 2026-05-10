"use client";

import { useRouter } from "next/navigation";
import type { Expense } from "@prisma/client";
import { deleteExpense } from "@/actions/expense-actions";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { format } from "date-fns";

export function ExpenseList({
  tripId,
  expenses,
}: {
  tripId: string;
  expenses: Expense[];
}) {
  const router = useRouter();
  return (
    <GlassCard className="border-white/15">
      <h3 className="font-semibold">Expenses</h3>
      <ul className="mt-3 space-y-2 text-sm">
        {expenses.map((e) => (
          <li
            key={e.id}
            className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 dark:bg-black/25"
          >
            <span>
              {e.category} · ${Number(e.amount).toFixed(2)} — {e.memo ?? "—"}{" "}
              <span className="text-muted-foreground">
                ({format(e.date, "MMM d")})
              </span>
            </span>
            <Button
              type="button"
              variant="ghost"
              className="h-8 text-red-400"
              onClick={async () => {
                await deleteExpense(e.id, tripId);
                router.refresh();
              }}
            >
              Remove
            </Button>
          </li>
        ))}
        {expenses.length === 0 && (
          <li className="text-muted-foreground">No expenses logged.</li>
        )}
      </ul>
    </GlassCard>
  );
}
