import Link from "next/link";
import prisma from "@/lib/prisma";
import { GlassCard } from "@/components/ui/glass-card";
import { AdminRevenueChart } from "@/components/admin/admin-revenue-chart";

export default async function AdminDashboardPage() {
  const since = new Date(Date.now() - 14 * 86400000);

  const [
    userCount,
    tripCount,
    planCount,
    revenueAgg,
    popularDest,
    popularStops,
    recentTrips,
    recentTripCreates,
    packagePickCounts,
    selectionCustomers,
    packages,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.trip.count(),
    prisma.plan.count(),
    prisma.revenueEvent.aggregate({ _sum: { amount: true } }),
    prisma.trip.groupBy({
      by: ["destination"],
      _count: { destination: true },
      orderBy: { _count: { destination: "desc" } },
      take: 8,
    }),
    prisma.destination.groupBy({
      by: ["name"],
      _count: { name: true },
      orderBy: { _count: { name: "desc" } },
      take: 10,
    }),
    prisma.trip.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { owner: { select: { email: true } } },
    }),
    prisma.trip.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true },
    }),
    prisma.packageSelection.groupBy({
      by: ["packageTripId"],
      _count: { id: true },
    }),
    prisma.packageSelection.findMany({
      distinct: ["userId"],
      select: { userId: true },
    }),
    prisma.packageTrip.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, title: true, slug: true },
    }),
  ]);

  const activeUsers = await prisma.user.count({
    where: {
      trips: { some: { updatedAt: { gte: new Date(Date.now() - 7 * 86400000) } } },
    },
  });

  const revenueSeries = await prisma.revenueEvent.findMany({
    orderBy: { occurredAt: "asc" },
    take: 12,
  });

  const chartData = revenueSeries.map((r) => ({
    label: r.occurredAt.toISOString().slice(0, 10),
    amount: Number(r.amount),
  }));

  const totalRevenue = Number(revenueAgg._sum.amount ?? 0);

  const trendMap = new Map<string, number>();
  for (const t of recentTripCreates) {
    const key = t.createdAt.toISOString().slice(0, 10);
    trendMap.set(key, (trendMap.get(key) ?? 0) + 1);
  }
  const trendDays = Array.from(trendMap.entries()).sort(([a], [b]) =>
    a.localeCompare(b),
  );

  const titleByPackageId = new Map(packages.map((p) => [p.id, p.title]));
  const packageRanking = packagePickCounts
    .map((row) => ({
      title: titleByPackageId.get(row.packageTripId) ?? row.packageTripId,
      count: row._count.id,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const totalPackagePicks = packagePickCounts.reduce((s, r) => s + r._count.id, 0);
  const customersWhoPickedPackages = selectionCustomers.length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-bold text-white">Admin overview</h1>
        <Link
          href="/admin/packages"
          className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-sm font-medium text-cyan-100 hover:bg-cyan-500/25"
        >
          Manage packages
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <GlassCard>
          <p className="text-sm text-muted-foreground">Total users</p>
          <p className="text-3xl font-bold text-cyan-300">{userCount}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-sm text-muted-foreground">Total trips</p>
          <p className="text-3xl font-bold text-cyan-300">{tripCount}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-sm text-muted-foreground">Saved trip plans</p>
          <p className="text-3xl font-bold text-cyan-300">{planCount}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-sm text-muted-foreground">Demo revenue total</p>
          <p className="text-3xl font-bold text-cyan-300">${totalRevenue.toFixed(0)}</p>
        </GlassCard>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <GlassCard>
          <p className="text-sm text-muted-foreground">Package picks (all time)</p>
          <p className="text-2xl font-semibold text-white">{totalPackagePicks}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Times travelers chose a curated package starter
          </p>
        </GlassCard>
        <GlassCard>
          <p className="text-sm text-muted-foreground">Customers who chose a package</p>
          <p className="text-2xl font-semibold text-white">{customersWhoPickedPackages}</p>
          <p className="mt-1 text-xs text-muted-foreground">Distinct accounts with ≥1 package selection</p>
        </GlassCard>
        <GlassCard>
          <p className="text-sm text-muted-foreground">Active users (trips touched in 7d)</p>
          <p className="text-2xl font-semibold text-white">{activeUsers}</p>
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <h2 className="mb-4 font-semibold text-white">Revenue (demo events)</h2>
          <AdminRevenueChart data={chartData} />
        </GlassCard>
        <GlassCard>
          <h2 className="mb-4 font-semibold text-white">New trips (last 14 days)</h2>
          {trendDays.length === 0 ? (
            <p className="text-sm text-muted-foreground">No trips created in this window.</p>
          ) : (
            <ul className="space-y-2 text-sm text-muted-foreground">
              {trendDays.map(([day, n]) => (
                <li key={day} className="flex justify-between gap-4">
                  <span className="text-white">{day}</span>
                  <span>
                    {n} trip{n === 1 ? "" : "s"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard>
          <h2 className="mb-4 font-semibold text-white">Popular trip hubs</h2>
          <p className="mb-3 text-xs text-muted-foreground">
            Primary destination field on trips — where travelers say they&apos;re going.
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {popularDest.map((p) => (
              <li key={p.destination} className="flex justify-between gap-2">
                <span className="text-white">{p.destination}</span>
                <span>{p._count.destination} trips</span>
              </li>
            ))}
          </ul>
        </GlassCard>
        <GlassCard>
          <h2 className="mb-4 font-semibold text-white">Busiest route stops</h2>
          <p className="mb-3 text-xs text-muted-foreground">
            Cities appearing on itineraries — higher counts mean more people passed through.
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {popularStops.map((p) => (
              <li key={p.name} className="flex justify-between gap-2">
                <span className="text-white">{p.name}</span>
                <span>{p._count.name} stops</span>
              </li>
            ))}
          </ul>
        </GlassCard>
        <GlassCard>
          <h2 className="mb-4 font-semibold text-white">Top curated packages</h2>
          <p className="mb-3 text-xs text-muted-foreground">Selections per starter template.</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {packageRanking.length === 0 && (
              <li className="text-muted-foreground">Add packages under Admin → Packages or run db seed.</li>
            )}
            {packageRanking.map((row) => (
              <li key={row.title} className="flex justify-between gap-2">
                <span className="line-clamp-2 text-white">{row.title}</span>
                <span>{row.count}</span>
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>

      <GlassCard>
        <h2 className="mb-4 font-semibold text-white">Recent trips</h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="text-muted-foreground">
                <th className="py-2">Title</th>
                <th>Owner</th>
                <th>Destination</th>
              </tr>
            </thead>
            <tbody>
              {recentTrips.map((t) => (
                <tr key={t.id} className="border-t border-white/10">
                  <td className="py-2 text-white">{t.title}</td>
                  <td className="text-muted-foreground">{t.owner.email}</td>
                  <td className="text-muted-foreground">{t.destination}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
