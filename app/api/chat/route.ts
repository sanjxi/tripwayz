import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { NextRequest } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response("Unauthorized", { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const messages = body?.messages as { role: string; content: string }[] | undefined;
  const tripId = body?.tripId as string | undefined;

  if (!messages?.length) {
    return new Response("Invalid body", { status: 400 });
  }

  let tripContext = "";
  if (tripId) {
    const trip = await prisma.trip.findFirst({
      where: { id: tripId, ownerId: session.user.id },
      include: { plans: { orderBy: { createdAt: "desc" }, take: 1 } },
    });
    if (trip) {
      tripContext = `Current trip: ${trip.title} → ${trip.destination}. Budget: ${trip.budget}. Plan excerpt: ${JSON.stringify(trip.plans[0]?.payload ?? {}).slice(0, 3500)}`;
    }
  }

  if (!process.env.OPENAI_API_KEY) {
    return Response.json({
      text: "Set OPENAI_API_KEY to enable the TripWayz assistant. Until then, build your trip manually on the itinerary and budget pages.",
    });
  }

  const { text } = await generateText({
    model: openai(process.env.OPENAI_MODEL ?? "gpt-4o-mini"),
    system: `You are TripWayz travel assistant. Be concise, friendly, and actionable. ${tripContext}`,
    messages: messages.map((m) => ({
      role: m.role as "user" | "assistant" | "system",
      content: m.content,
    })),
  });

  return Response.json({ text });
}
