import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";
import { TripTabs } from "@/components/trips/trip-tabs";
import { NotesPanel } from "@/components/notes/notes-panel";
import { GlassCard } from "@/components/ui/glass-card";

type Props = { params: { tripId: string } };

export default async function NotesPage({ params }: Props) {
  const user = await requireUser();
  const trip = await prisma.trip.findFirst({
    where: { id: params.tripId, ownerId: user.id },
    include: {
      notesJournal: { orderBy: { dayDate: "desc" } },
    },
  });
  if (!trip) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Notes & journal</h1>
        <p className="text-muted-foreground">{trip.title}</p>
      </div>
      <TripTabs tripId={trip.id} />
      <GlassCard className="border-white/15">
        <NotesPanel tripId={trip.id} notes={trip.notesJournal} tripStart={trip.startDate} />
      </GlassCard>
    </div>
  );
}
