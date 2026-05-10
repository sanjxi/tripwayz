import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";
import { GlassCard } from "@/components/ui/glass-card";
import { format } from "date-fns";

export default async function HistoryPage() {
  const user = await requireUser();
  const entries = await prisma.travelHistoryEntry.findMany({
    where: { userId: user.id },
    orderBy: { visitedAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Travel history</h1>
      <GlassCard className="border-white/15">
        <ul className="space-y-2 text-sm">
          {entries.map((e) => (
            <li
              key={e.id}
              className="flex justify-between border-b border-white/5 py-2 last:border-0"
            >
              <span>{e.destination}</span>
              <span className="text-muted-foreground">
                {format(e.visitedAt, "MMM d, yyyy")}
              </span>
            </li>
          ))}
          {entries.length === 0 && (
            <li className="text-muted-foreground">
              Completed trips can append history entries from trip tools later.
            </li>
          )}
        </ul>
      </GlassCard>
    </div>
  );
}
