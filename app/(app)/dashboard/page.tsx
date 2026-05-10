import Link from "next/link";
import { format } from "date-fns";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { CitySearch } from "@/components/search/city-search";
import { CurrencyConverter } from "@/components/widgets/currency-converter";
import { TravelChat } from "@/components/assistant/travel-chat";
import { PackageTripsShowcase } from "@/components/dashboard/package-trips-showcase";

export default async function DashboardPage() {
  const user = await requireUser();
  const trips = await prisma.trip.findMany({
    where: { ownerId: user.id },
    orderBy: { startDate: "asc" },
    take: 5,
  });

  const upcoming = trips.filter((t) => t.startDate >= new Date()).slice(0, 3);

  const expenseAgg = await prisma.expense.groupBy({
    by: ["tripId"],
    _sum: { amount: true },
    where: { trip: { ownerId: user.id } },
  });
  const totalSpent = expenseAgg.reduce(
    (acc, e) => acc + Number(e._sum.amount ?? 0),
    0,
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back{user.name ? `, ${user.name}` : ""}.
        </p>
      </div>

      <GlassCard className="border border-cyan-500/20 bg-gradient-to-r from-indigo-900/30 to-cyan-900/20">
        <h2 className="text-lg font-semibold">Plan your next escape</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a trip, build your itinerary day by day, and track budget on one canvas.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/trips/new">Create trip</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/trips">My trips</Link>
          </Button>
        </div>
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="border-white/15 lg:col-span-2">
          <h3 className="font-semibold">Upcoming trips</h3>
          <ul className="mt-4 space-y-3">
            {upcoming.length === 0 && (
              <li className="text-sm text-muted-foreground">No upcoming trips yet.</li>
            )}
            {upcoming.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/trips/${t.id}`}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm transition hover:bg-white/10 dark:bg-black/25"
                >
                  <span>{t.title}</span>
                  <span className="text-muted-foreground">
                    {format(t.startDate, "MMM d")} → {format(t.endDate, "MMM d")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </GlassCard>
        <GlassCard className="border-white/15">
          <h3 className="font-semibold">Budget pulse</h3>
          <p className="mt-3 text-3xl font-bold text-cyan-300">
            ${totalSpent.toFixed(0)}
          </p>
          <p className="text-sm text-muted-foreground">Logged expenses across trips</p>
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CitySearch />
        <CurrencyConverter />
      </div>

      <TravelChat />

      <PackageTripsShowcase />
    </div>
  );
}
