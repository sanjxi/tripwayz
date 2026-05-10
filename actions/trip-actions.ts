"use server";

import { revalidatePath } from "next/cache";
import { randomBytes } from "crypto";
import { TripStatus, ActivityType, type Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { requireUser } from "@/lib/auth-guard";
import { tripFormSchema } from "@/lib/validations/trip";
import { getSupabaseService } from "@/lib/supabase";
import {
  mergeDestinationOrder,
  parsePlannerMeta,
  splitCityList,
  tripDaysInclusive,
} from "@/lib/trip-places";

function slugify(len = 10) {
  return randomBytes(len).toString("base64url").slice(0, len);
}

export async function createTrip(input: unknown) {
  const user = await requireUser();
  const parsed = tripFormSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }
  const d = parsed.data;
  const plannerMeta: Prisma.InputJsonValue = {
    startingCity: d.startingCity ?? null,
    stopsCities: d.stopsCities ?? null,
    sightseeingNotes: d.sightseeingNotes ?? null,
  };

  const trip = await prisma.trip.create({
    data: {
      ownerId: user.id,
      title: d.title,
      destination: d.destination,
      startDate: d.startDate,
      endDate: d.endDate,
      budget: d.budget ?? undefined,
      travelers: d.travelers,
      notes: d.notes ?? undefined,
      interests: d.interests ?? [],
      travelStyle: d.travelStyle,
      transportPref: d.transportPref,
      foodPrefs: d.foodPrefs ?? undefined,
      coverImageUrl: d.coverImageUrl || undefined,
      status: TripStatus.PLANNING,
      plannerMeta,
    },
  });

  if (d.packageTripId) {
    const pkg = await prisma.packageTrip.findFirst({
      where: { id: d.packageTripId, active: true },
    });
    if (pkg) {
      await prisma.packageSelection.upsert({
        where: {
          userId_packageTripId: {
            userId: user.id,
            packageTripId: pkg.id,
          },
        },
        create: {
          userId: user.id,
          packageTripId: pkg.id,
          tripId: trip.id,
        },
        update: { tripId: trip.id },
      });
    }
  }

  const route = mergeDestinationOrder(
    d.startingCity,
    d.stopsCities,
    d.destination,
  );
  if (route.length > 0) {
    await prisma.destination.createMany({
      data: route.map((name, order) => ({
        tripId: trip.id,
        name,
        order,
      })),
    });
  }

  const days = tripDaysInclusive(d.startDate, d.endDate);
  const sightHints = splitCityList(d.sightseeingNotes);
  const interestHint =
    (d.interests ?? []).length > 0
      ? `Themes: ${(d.interests ?? []).join(", ")}`
      : "Add specific sights in your itinerary";

  for (let day = 0; day < days; day++) {
    const hint = sightHints[day];
    const primary = route[route.length - 1] ?? d.destination;
    const title =
      day === 0
        ? route.length > 1
          ? `Arrival — ${route[0]} area`
          : `Arrival — ${primary}`
        : `Day ${day + 1} — Sightseeing around ${primary}`;
    const notes =
      hint ??
      (day === 0
        ? `${interestHint}. Outline transport from ${d.startingCity?.trim() || "origin"} if needed.`
        : `Sightseeing & local highlights — refine times in Itinerary.`);

    await prisma.activity.create({
      data: {
        tripId: trip.id,
        title,
        type: ActivityType.SIGHTSEEING,
        dayIndex: day,
        order: 0,
        notes: notes.slice(0, 2000),
      },
    });
  }

  revalidatePath("/trips");
  revalidatePath("/dashboard");
  return { tripId: trip.id };
}

export async function updateTrip(tripId: string, input: unknown) {
  const user = await requireUser();
  const trip = await prisma.trip.findFirst({
    where: { id: tripId, ownerId: user.id },
  });
  if (!trip) return { error: { _form: ["Trip not found"] } };

  const parsed = tripFormSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }
  const d = parsed.data;
  const prevMeta = parsePlannerMeta(trip.plannerMeta);
  const plannerMeta: Prisma.InputJsonValue = {
    ...prevMeta,
    startingCity: d.startingCity ?? null,
    stopsCities: d.stopsCities ?? null,
    sightseeingNotes: d.sightseeingNotes ?? null,
  };

  await prisma.trip.update({
    where: { id: tripId },
    data: {
      title: d.title,
      destination: d.destination,
      startDate: d.startDate,
      endDate: d.endDate,
      budget: d.budget ?? undefined,
      travelers: d.travelers,
      notes: d.notes ?? undefined,
      interests: d.interests ?? [],
      travelStyle: d.travelStyle,
      transportPref: d.transportPref,
      foodPrefs: d.foodPrefs ?? undefined,
      coverImageUrl: d.coverImageUrl || undefined,
      plannerMeta,
    },
  });

  await prisma.destination.deleteMany({ where: { tripId } });
  const route = mergeDestinationOrder(
    d.startingCity,
    d.stopsCities,
    d.destination,
  );
  if (route.length > 0) {
    await prisma.destination.createMany({
      data: route.map((name, order) => ({
        tripId,
        name,
        order,
      })),
    });
  }
  revalidatePath("/trips");
  revalidatePath(`/trips/${tripId}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteTrip(tripId: string) {
  const user = await requireUser();
  const trip = await prisma.trip.findFirst({
    where: { id: tripId, ownerId: user.id },
  });
  if (!trip) return { error: "Not found" };
  await prisma.trip.delete({ where: { id: tripId } });
  revalidatePath("/trips");
  revalidatePath("/dashboard");
  return { success: true };
}

async function cloneTripRecord(
  sourceId: string,
  newOwnerId: string,
  titleSuffix: string,
) {
  const source = await prisma.trip.findUnique({
    where: { id: sourceId },
    include: {
      destinations: true,
      activities: true,
      packingItems: true,
      expenses: true,
      plans: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  if (!source) return { error: "Not found" as const };

  const copy = await prisma.trip.create({
    data: {
      ownerId: newOwnerId,
      title: `${source.title}${titleSuffix}`,
      destination: source.destination,
      startDate: source.startDate,
      endDate: source.endDate,
      budget: source.budget ?? undefined,
      travelers: source.travelers,
      notes: source.notes ?? undefined,
      interests: source.interests,
      travelStyle: source.travelStyle,
      transportPref: source.transportPref,
      foodPrefs: source.foodPrefs ?? undefined,
      coverImageUrl: source.coverImageUrl ?? undefined,
      status: TripStatus.DRAFT,
      plannerMeta: source.plannerMeta
        ? (source.plannerMeta as Prisma.InputJsonValue)
        : undefined,
    },
  });

  const destMap = new Map<string, string>();
  for (const dest of source.destinations) {
    const nd = await prisma.destination.create({
      data: {
        tripId: copy.id,
        name: dest.name,
        lat: dest.lat ?? undefined,
        lng: dest.lng ?? undefined,
        order: dest.order,
        dayIndex: dest.dayIndex ?? undefined,
        notes: dest.notes ?? undefined,
      },
    });
    destMap.set(dest.id, nd.id);
  }

  for (const act of source.activities) {
    await prisma.activity.create({
      data: {
        tripId: copy.id,
        destinationId: act.destinationId
          ? destMap.get(act.destinationId) ?? undefined
          : undefined,
        title: act.title,
        type: act.type,
        startTime: act.startTime ?? undefined,
        endTime: act.endTime ?? undefined,
        cost: act.cost ?? undefined,
        location: act.location ?? undefined,
        dayIndex: act.dayIndex,
        order: act.order,
        notes: act.notes ?? undefined,
      },
    });
  }

  for (const p of source.packingItems) {
    await prisma.packingItem.create({
      data: {
        tripId: copy.id,
        category: p.category,
        label: p.label,
        done: false,
        order: p.order,
      },
    });
  }

  if (source.plans[0]) {
    await prisma.plan.create({
      data: {
        tripId: copy.id,
        payload: source.plans[0].payload as Prisma.InputJsonValue,
        version: source.plans[0].version,
        model: source.plans[0].model,
      },
    });
  }

  revalidatePath("/trips");
  revalidatePath("/dashboard");
  return { tripId: copy.id };
}

export async function duplicateTrip(tripId: string) {
  const user = await requireUser();
  const own = await prisma.trip.findFirst({
    where: { id: tripId, ownerId: user.id },
  });
  if (!own) return { error: "Not found" };
  return cloneTripRecord(tripId, user.id, " (copy)");
}

export async function createShareLink(tripId: string) {
  const user = await requireUser();
  const trip = await prisma.trip.findFirst({
    where: { id: tripId, ownerId: user.id },
  });
  if (!trip) return { error: "Not found" };

  await prisma.sharedTrip.deleteMany({ where: { tripId } });
  const slug = slugify(12);
  await prisma.sharedTrip.create({
    data: { tripId, publicSlug: slug },
  });
  revalidatePath(`/trips/${tripId}`);
  return { slug };
}

export async function copyTripFromShare(slug: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "UNAUTH" as const };
  const user = session.user;
  const shared = await prisma.sharedTrip.findUnique({
    where: { publicSlug: slug },
    include: { trip: true },
  });
  if (!shared?.trip) return { error: "Not found" };

  return cloneTripRecord(shared.trip.id, user.id, " (from share)");
}

export async function uploadTripCover(formData: FormData) {
  const user = await requireUser();
  const tripId = String(formData.get("tripId") ?? "");
  const file = formData.get("file");
  if (!tripId || !(file instanceof File) || file.size === 0) {
    return { error: "Invalid upload" };
  }
  const supabase = getSupabaseService();
  if (!supabase) {
    return { error: "Storage not configured (set Supabase env vars)." };
  }
  const trip = await prisma.trip.findFirst({
    where: { id: tripId, ownerId: user.id },
  });
  if (!trip) return { error: "Trip not found" };

  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${user.id}/${tripId}/cover.${ext}`;
  const buf = Buffer.from(await file.arrayBuffer());
  const { error, data } = await supabase.storage
    .from("trip-covers")
    .upload(path, buf, { upsert: true, contentType: file.type });

  if (error) return { error: error.message };

  const {
    data: { publicUrl },
  } = supabase.storage.from("trip-covers").getPublicUrl(data.path);

  await prisma.trip.update({
    where: { id: tripId },
    data: { coverImageUrl: publicUrl },
  });
  revalidatePath(`/trips/${tripId}`);
  return { url: publicUrl };
}
