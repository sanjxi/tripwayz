"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createExpense } from "@/actions/expense-actions";
import { ExpenseCategory } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function BudgetExpenseForm({ tripId }: { tripId: string }) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("FOOD");
  const [memo, setMemo] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await createExpense({
      tripId,
      category,
      amount: Number(amount),
      memo,
    });
    setAmount("");
    setMemo("");
    setLoading(false);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap gap-2">
      <select
        className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm dark:bg-black/30"
        value={category}
        onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
      >
        {(Object.values(ExpenseCategory).filter(
          (v) => typeof v === "string",
        ) as ExpenseCategory[]).map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <Input
        type="number"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="w-32"
      />
      <Input
        placeholder="Memo"
        value={memo}
        onChange={(e) => setMemo(e.target.value)}
        className="max-w-xs"
      />
      <Button type="submit" disabled={loading}>
        Add expense
      </Button>
    </form>
  );
}
