import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";
import { TripForm } from "@/components/trips/trip-form";
import { parsePlannerMeta } from "@/lib/trip-places";

type Props = { params: { tripId: string } };

export default async function EditTripPage({ params }: Props) {
  const user = await requireUser();
  const trip = await prisma.trip.findFirst({
    where: { id: params.tripId, ownerId: user.id },
  });
  if (!trip) notFound();

  const meta = parsePlannerMeta(trip.plannerMeta);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold">Edit trip</h1>
      <TripForm
        tripId={trip.id}
        defaultValues={{
          title: trip.title,
          destination: trip.destination,
          startingCity: meta.startingCity ?? "",
          stopsCities: meta.stopsCities ?? "",
          sightseeingNotes: meta.sightseeingNotes ?? "",
          startDate: trip.startDate,
          endDate: trip.endDate,
          budget: trip.budget != null ? Number(trip.budget) : undefined,
          travelers: trip.travelers,
          notes: trip.notes ?? "",
          interests: trip.interests,
          travelStyle: trip.travelStyle,
          transportPref: trip.transportPref,
          foodPrefs: trip.foodPrefs ?? "",
          coverImageUrl: trip.coverImageUrl ?? "",
        }}
      />
    </div>
  );
}
