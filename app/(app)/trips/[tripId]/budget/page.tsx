import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";
import { TripTabs } from "@/components/trips/trip-tabs";
import { GlassCard } from "@/components/ui/glass-card";
import { BudgetRecharts } from "@/components/charts/budget-recharts";
import { BudgetExpenseForm } from "@/components/trips/budget-expense-form";
import { ExpenseList } from "@/components/trips/expense-list";

type Props = { params: { tripId: string } };

export default async function BudgetPage({ params }: Props) {
  const user = await requireUser();
  const trip = await prisma.trip.findFirst({
    where: { id: params.tripId, ownerId: user.id },
    include: {
      expenses: { orderBy: { date: "desc" } },
    },
  });
  if (!trip) notFound();

  const byCat = trip.expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + Number(e.amount);
    return acc;
  }, {});
  const chartData = Object.entries(byCat).map(([category, amount]) => ({
    category,
    amount,
  }));

  const total = trip.expenses.reduce((s, e) => s + Number(e.amount), 0);
  const budgetNum = trip.budget != null ? Number(trip.budget) : null;
  const over = budgetNum != null && total > budgetNum;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Budget analytics</h1>
        <p className="text-muted-foreground">{trip.title}</p>
      </div>
      <TripTabs tripId={trip.id} />
      {over && (
        <GlassCard className="border-red-500/40 bg-red-950/30">
          <p className="text-sm font-medium text-red-200">
            You are over planned budget by ${(total - (budgetNum ?? 0)).toFixed(0)}.
          </p>
        </GlassCard>
      )}
      <GlassCard className="border-white/15">
        <BudgetRecharts data={chartData} budget={budgetNum} />
      </GlassCard>
      <BudgetExpenseForm tripId={trip.id} />
      <ExpenseList tripId={trip.id} expenses={trip.expenses} />
    </div>
  );
}
