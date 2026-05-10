import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";
import { TripTabs } from "@/components/trips/trip-tabs";
import { PackingBoard } from "@/components/packing/packing-board";
import { GlassCard } from "@/components/ui/glass-card";

type Props = { params: { tripId: string } };

export default async function PackingPage({ params }: Props) {
  const user = await requireUser();
  const trip = await prisma.trip.findFirst({
    where: { id: params.tripId, ownerId: user.id },
    include: {
      packingItems: { orderBy: [{ category: "asc" }, { order: "asc" }] },
    },
  });
  if (!trip) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Packing checklist</h1>
        <p className="text-muted-foreground">{trip.title}</p>
      </div>
      <TripTabs tripId={trip.id} />
      <GlassCard className="border-white/15">
        <PackingBoard tripId={trip.id} items={trip.packingItems} />
      </GlassCard>
    </div>
  );
}
