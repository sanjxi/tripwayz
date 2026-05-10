import Link from "next/link";
import Image from "next/image";
import prisma from "@/lib/prisma";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { AdminDeletePackageButton } from "@/components/admin/admin-delete-package-button";

export default async function AdminPackagesPage() {
  const packs = await prisma.packageTrip.findMany({
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Package trips</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Curated starters shown on the user dashboard. Use any image URL or the random placeholder.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/packages/new">Add package</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {packs.map((p) => (
          <GlassCard key={p.id} className="flex flex-col overflow-hidden border-white/15 md:flex-row">
            <div className="relative h-40 w-full shrink-0 bg-black/40 md:h-auto md:w-44">
              {p.coverImageUrl ? (
                <Image
                  src={p.coverImageUrl}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width:768px) 100vw, 180px"
                  unoptimized
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                  No image
                </div>
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-semibold text-white">{p.title}</h2>
                  <p className="text-sm text-muted-foreground">{p.destination}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    <code className="rounded bg-white/10 px-1.5 py-0.5">{p.slug}</code>
                    {!p.active && (
                      <span className="ml-2 text-amber-300">Inactive</span>
                    )}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button variant="outline" asChild className="text-sm">
                    <Link href={`/admin/packages/${p.id}/edit`}>Edit</Link>
                  </Button>
                  <AdminDeletePackageButton packageId={p.id} title={p.title} />
                </div>
              </div>
              <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{p.summary}</p>
            </div>
          </GlassCard>
        ))}
      </div>
      {packs.length === 0 && (
        <GlassCard className="border-white/15 text-center text-muted-foreground">
          No packages yet. Add one or run <code className="text-cyan-300">npm run db:seed</code> to load defaults.
        </GlassCard>
      )}
    </div>
  );
}
