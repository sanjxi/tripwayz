import { notFound } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { GlassCard } from "@/components/ui/glass-card";
import { format } from "date-fns";
import { CopyTripButton } from "@/components/trips/copy-trip-button";

type Props = { params: { slug: string } };

export default async function SharedTripPage({ params }: Props) {
  const shared = await prisma.sharedTrip.findUnique({
    where: { publicSlug: params.slug },
    include: {
      trip: {
        include: {
          activities: { orderBy: [{ dayIndex: "asc" }, { order: "asc" }] },
        },
      },
    },
  });
  if (!shared?.trip) notFound();
  const trip = shared.trip;

  return (
    <div className="mesh-gradient min-h-screen px-4 py-16">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link href="/" className="text-sm text-cyan-400 hover:underline">
          ← TripWayz home
        </Link>
        <GlassCard className="border-white/20">
          <p className="text-xs uppercase tracking-wide text-purple-300">Shared trip</p>
          <h1 className="mt-2 text-3xl font-bold">{trip.title}</h1>
          <p className="text-muted-foreground">{trip.destination}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {format(trip.startDate, "MMM d")} — {format(trip.endDate, "MMM d, yyyy")}
          </p>
        </GlassCard>
        <GlassCard className="border-white/15">
          <h2 className="font-semibold">Itinerary (read-only)</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {trip.activities.map((a) => (
              <li key={a.id}>
                <span className="text-cyan-300">D{a.dayIndex + 1}</span> · {a.title}
              </li>
            ))}
          </ul>
        </GlassCard>
        <CopyTripButton slug={params.slug} />
      </div>
    </div>
  );
}
