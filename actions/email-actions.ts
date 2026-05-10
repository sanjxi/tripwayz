"use server";

import { requireUser } from "@/lib/auth-guard";
import prisma from "@/lib/prisma";
import { Resend } from "resend";

export async function emailTripItinerary(tripId: string, toEmail: string) {
  const user = await requireUser();
  const trip = await prisma.trip.findFirst({
    where: { id: tripId, ownerId: user.id },
    include: {
      activities: { orderBy: [{ dayIndex: "asc" }, { order: "asc" }] },
      plans: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  if (!trip) return { error: "Trip not found" };

  const lines = trip.activities.map(
    (a) => `Day ${a.dayIndex + 1}: ${a.title}${a.notes ? ` — ${a.notes}` : ""}`,
  );
  const html = `<h1>${trip.title}</h1><p>${trip.destination}</p><pre>${lines.join("\n")}</pre>`;

  const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;
  if (!resend) {
    console.info("[TripWayz] Email itinerary (no RESEND_API_KEY)", toEmail, lines);
    return { ok: true, dev: true };
  }
  const from = process.env.EMAIL_FROM ?? "TripWayz <onboarding@resend.dev>";
  await resend.emails.send({
    from,
    to: toEmail,
    subject: `Your TripWayz itinerary: ${trip.title}`,
    html,
  });
  return { ok: true };
}
