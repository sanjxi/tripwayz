import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { registerPackageInterest } from "@/actions/package-interest";
import { requireUser } from "@/lib/auth-guard";
import type { TripFormInput } from "@/lib/validations/trip";
import { TripForm } from "@/components/trips/trip-form";

export const metadata: Metadata = {
  title: "Create trip",
};

export default async function NewTripPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  await requireUser();
  const raw = searchParams?.package;
  const slug =
    typeof raw === "string" ? raw : Array.isArray(raw) ? raw[0] : undefined;

  let packageDefaults: Partial<TripFormInput> | undefined;
  if (slug) {
    await registerPackageInterest(slug);
    const pkg = await prisma.packageTrip.findFirst({
      where: { slug, active: true },
    });
    if (pkg) {
      const start = new Date();
      const end = new Date(start);
      end.setDate(end.getDate() + pkg.durationDays);
      packageDefaults = {
        title: pkg.title,
        destination: pkg.destination,
        startDate: start,
        endDate: end,
        budget:
          pkg.suggestedBudget != null ? Number(pkg.suggestedBudget) : undefined,
        interests: [...pkg.interests],
        travelStyle: pkg.travelStyle,
        transportPref: pkg.transportPref,
        packageTripId: pkg.id,
      };
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Create trip</h1>
        <p className="text-muted-foreground">
          Step through cities, dates, travelers, sightseeing themes, and approx. budget — we&apos;ll add
          route stops and starter day plans automatically.
        </p>
      </div>
      <TripForm defaultValues={packageDefaults} />
    </div>
  );
}
