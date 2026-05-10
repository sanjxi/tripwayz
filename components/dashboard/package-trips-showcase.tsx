import Link from "next/link";
import Image from "next/image";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { GlassCard } from "@/components/ui/glass-card";

export async function PackageTripsShowcase() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  const [packs, counts] = await Promise.all([
    prisma.packageTrip.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
      take: 24,
    }),
    prisma.packageSelection.groupBy({
      by: ["packageTripId"],
      _count: { id: true },
    }),
  ]);

  const idToSlug = new Map(packs.map((p) => [p.id, p.slug]));
  const picksBySlug = new Map<string, number>();
  for (const row of counts) {
    const slug = idToSlug.get(row.packageTripId);
    if (slug) picksBySlug.set(slug, row._count.id);
  }

  return (
    <GlassCard className="border-white/15">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-semibold">Curated package trips</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Start from a template — dates and budget pre-fill.
            {isAdmin && (
              <>
                {" "}
                <Link href="/admin/packages" className="text-cyan-400 hover:underline">
                  Manage packages
                </Link>
                .
              </>
            )}
          </p>
        </div>
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {packs.map((p) => {
          const picks = picksBySlug.get(p.slug) ?? 0;
          return (
            <li key={p.id}>
              <Link
                href={`/trips/new?package=${encodeURIComponent(p.slug)}`}
                className="flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-white/5 text-sm transition hover:border-cyan-400/40 hover:bg-white/10 dark:bg-black/20"
              >
                {p.coverImageUrl ? (
                  <div className="relative aspect-[16/10] w-full bg-black/40">
                    <Image
                      src={p.coverImageUrl}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      unoptimized
                    />
                  </div>
                ) : null}
                <div className="flex flex-1 flex-col p-4">
                <span className="font-medium text-foreground">{p.title}</span>
                <span className="mt-1 text-muted-foreground">{p.destination}</span>
                <span className="mt-2 text-xs text-muted-foreground">
                  {p.durationDays} days
                  {p.suggestedBudget != null &&
                    ` · from ~$${Number(p.suggestedBudget).toFixed(0)}`}
                </span>
                {p.highlights.length > 0 && (
                  <span className="mt-2 line-clamp-2 text-xs text-cyan-200/90">
                    {p.highlights.join(" · ")}
                  </span>
                )}
                {picks > 0 && (
                  <span className="mt-auto pt-3 text-[11px] text-muted-foreground">
                    {picks} traveler{picks === 1 ? "" : "s"} picked this package
                  </span>
                )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </GlassCard>
  );
}
