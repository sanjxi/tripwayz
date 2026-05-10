import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { format } from "date-fns";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";
import { GlassCard } from "@/components/ui/glass-card";
import { TripTabs } from "@/components/trips/trip-tabs";
import { TripMap } from "@/components/trips/trip-map";
import { WeatherCard } from "@/components/widgets/weather-card";
import { TripActionsBar } from "@/components/trips/trip-actions-bar";
import { PdfExportButton } from "@/components/trips/pdf-export-button";
import { TravelChat } from "@/components/assistant/travel-chat";
import { Button } from "@/components/ui/button";

type Props = { params: { tripId: string } };

export default async function TripOverviewPage({ params }: Props) {
  const user = await requireUser();
  const trip = await prisma.trip.findFirst({
    where: { id: params.tripId, ownerId: user.id },
    include: {
      destinations: true,
      activities: { orderBy: [{ dayIndex: "asc" }, { order: "asc" }] },
      plans: { orderBy: { createdAt: "desc" }, take: 1 },
      _count: { select: { expenses: true, notesJournal: true } },
    },
  });
  if (!trip) notFound();

  const lat = trip.destinations[0]?.lat ?? 11.41;
  const lng = trip.destinations[0]?.lng ?? 76.7;

  const pdfLines = trip.activities.map((a) => ({
    day: a.dayIndex,
    text: a.title,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{trip.title}</h1>
          <p className="text-muted-foreground">{trip.destination}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {format(trip.startDate, "MMM d, yyyy")} — {format(trip.endDate, "MMM d, yyyy")} ·{" "}
            {trip.travelers} travelers
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href={`/trips/${trip.id}/edit`}>Edit</Link>
          </Button>
          <PdfExportButton title={trip.title} lines={pdfLines} />
        </div>
      </div>

      <TripTabs tripId={trip.id} />

      <TripActionsBar tripId={trip.id} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Suspense
          fallback={
            <GlassCard className="border-white/15">
              <p className="text-sm text-muted-foreground">Loading weather…</p>
            </GlassCard>
          }
        >
          <WeatherCard place={trip.destination} />
        </Suspense>
        <GlassCard className="border-white/15">
          <h3 className="font-semibold">Trip stats</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Budget: {trip.budget != null ? `$${Number(trip.budget)}` : "—"}</li>
            <li>Activities: {trip.activities.length}</li>
            <li>Expenses logged: {trip._count.expenses}</li>
            <li>Journal entries: {trip._count.notesJournal}</li>
          </ul>
        </GlassCard>
      </div>

      <GlassCard className="border-white/15">
        <h3 className="mb-3 font-semibold">Map</h3>
        <TripMap lat={lat} lng={lng} label={trip.destination} />
      </GlassCard>

      {trip.plans[0] && (
        <GlassCard className="border-white/15">
          <h3 className="font-semibold">Saved plan snapshot</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {(trip.plans[0].payload as { summary?: string })?.summary ??
              "Open the itinerary tab for activities and timing."}
          </p>
        </GlassCard>
      )}

      <TravelChat tripId={trip.id} />
    </div>
  );
}
