import Link from "next/link";
import { format } from "date-fns";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";

export default async function TripsPage() {
  const user = await requireUser();
  const trips = await prisma.trip.findMany({
    where: { ownerId: user.id },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My trips</h1>
          <p className="text-muted-foreground">Manage itineraries, budgets, and sharing.</p>
        </div>
        <Button asChild>
          <Link href="/trips/new">New trip</Link>
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {trips.map((t) => (
          <Link key={t.id} href={`/trips/${t.id}`}>
            <GlassCard className="h-full border-white/15 transition hover:-translate-y-0.5 hover:border-cyan-400/30">
              <h2 className="text-lg font-semibold">{t.title}</h2>
              <p className="text-sm text-muted-foreground">{t.destination}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                {format(t.startDate, "MMM d, yyyy")} — {format(t.endDate, "MMM d, yyyy")}
              </p>
            </GlassCard>
          </Link>
        ))}
        {trips.length === 0 && (
          <GlassCard className="border-white/15 md:col-span-2">
            <p className="text-muted-foreground">No trips yet. Create your first one to get started.</p>
            <Button asChild className="mt-4">
              <Link href="/trips/new">Create trip</Link>
            </Button>
          </GlassCard>
        )}
      </div>
    </div>
  );
}
