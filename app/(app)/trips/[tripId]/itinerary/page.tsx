import { notFound } from "next/navigation";
import { eachDayOfInterval } from "date-fns";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";
import { TripTabs } from "@/components/trips/trip-tabs";
import { ActivityBoard } from "@/components/itinerary/activity-board";
import { TripCalendar } from "@/components/itinerary/trip-calendar";
import { AddActivityForm } from "@/components/itinerary/add-activity-form";
import { GlassCard } from "@/components/ui/glass-card";

type Props = { params: { tripId: string } };

export default async function ItineraryPage({ params }: Props) {
  const user = await requireUser();
  const trip = await prisma.trip.findFirst({
    where: { id: params.tripId, ownerId: user.id },
    include: {
      activities: { orderBy: [{ dayIndex: "asc" }, { order: "asc" }] },
    },
  });
  if (!trip) notFound();

  const maxActivityDay = trip.activities.length
    ? Math.max(...trip.activities.map((a) => a.dayIndex))
    : 0;
  const tripDayCount = eachDayOfInterval({
    start: trip.startDate,
    end: trip.endDate,
  }).length;
  const maxDay = Math.max(maxActivityDay, tripDayCount - 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Itinerary</h1>
        <p className="text-muted-foreground">{trip.title}</p>
      </div>
      <TripTabs tripId={trip.id} />
      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="border-white/15 lg:col-span-2">
          <h3 className="mb-4 font-semibold">Timeline & drag-and-drop</h3>
          <ActivityBoard
            tripId={trip.id}
            activities={trip.activities.map((a) => ({
              id: a.id,
              title: a.title,
              dayIndex: a.dayIndex,
              order: a.order,
            }))}
          />
          <div className="mt-6 space-y-3">
            {Array.from({ length: maxDay + 1 }, (_, d) => (
              <AddActivityForm key={d} tripId={trip.id} dayIndex={d} />
            ))}
          </div>
        </GlassCard>
        <TripCalendar start={trip.startDate} end={trip.endDate} />
      </div>
    </div>
  );
}
