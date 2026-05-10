import prisma from "@/lib/prisma";
import { GlassCard } from "@/components/ui/glass-card";
import { AdminDeleteTripButton } from "@/components/admin/admin-delete-trip-button";
import { format } from "date-fns";

export default async function AdminTripsPage() {
  const trips = await prisma.trip.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { owner: { select: { email: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Trips</h1>
      <GlassCard>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="text-muted-foreground">
                <th className="py-2">Title</th>
                <th>Owner</th>
                <th>Destination</th>
                <th>Created</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {trips.map((t) => (
                <tr key={t.id} className="border-t border-white/10">
                  <td className="py-2 text-white">{t.title}</td>
                  <td className="text-muted-foreground">{t.owner.email}</td>
                  <td className="text-muted-foreground">{t.destination}</td>
                  <td className="text-muted-foreground">
                    {format(t.createdAt, "MMM d, yy")}
                  </td>
                  <td className="text-right">
                    <AdminDeleteTripButton tripId={t.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
