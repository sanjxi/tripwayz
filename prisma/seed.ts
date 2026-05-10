import { PrismaClient, Role, TripStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PACKAGE_CATALOG } from "./package-catalog";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_BOOTSTRAP_EMAIL ?? "admin@tripwayz.com";
  const adminPassword =
    process.env.ADMIN_BOOTSTRAP_PASSWORD ?? "TripWayz@123";

  const hash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    create: {
      email: adminEmail,
      name: "TripWayz Admin",
      password: hash,
      role: Role.ADMIN,
      emailVerified: new Date(),
    },
    update: {
      password: hash,
      role: Role.ADMIN,
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@tripwayz.com" },
    create: {
      email: "demo@tripwayz.com",
      name: "Demo Traveler",
      password: await bcrypt.hash("DemoTrip@123", 12),
      role: Role.USER,
      emailVerified: new Date(),
    },
    update: {},
  });

  for (const p of PACKAGE_CATALOG) {
    await prisma.packageTrip.upsert({
      where: { slug: p.slug },
      create: {
        slug: p.slug,
        title: p.title,
        destination: p.destination,
        summary: p.summary,
        durationDays: p.durationDays,
        suggestedBudget: p.suggestedBudget,
        highlights: p.highlights,
        interests: p.interests,
        travelStyle: p.travelStyle,
        transportPref: p.transportPref,
        sortOrder: p.sortOrder,
        active: true,
      },
      update: {
        title: p.title,
        destination: p.destination,
        summary: p.summary,
        durationDays: p.durationDays,
        suggestedBudget: p.suggestedBudget,
        highlights: p.highlights,
        interests: p.interests,
        travelStyle: p.travelStyle,
        transportPref: p.transportPref,
        sortOrder: p.sortOrder,
        active: true,
      },
    });
  }

  const existingTrips = await prisma.trip.count({
    where: { ownerId: demoUser.id },
  });
  if (existingTrips === 0) {
    const trip = await prisma.trip.create({
      data: {
        ownerId: demoUser.id,
        title: "Ooty long weekend",
        destination: "Ooty, India",
        startDate: new Date(),
        endDate: new Date(Date.now() + 3 * 86400000),
        budget: 450,
        travelers: 2,
        interests: ["nature", "tea", "hiking"],
        travelStyle: "BUDGET",
        transportPref: "MIXED",
        foodPrefs: "Vegetarian friendly",
        status: TripStatus.PLANNING,
      },
    });
    await prisma.expense.createMany({
      data: [
        {
          tripId: trip.id,
          category: "ACCOMMODATION",
          amount: 120,
          memo: "Homestay",
        },
        {
          tripId: trip.id,
          category: "FOOD",
          amount: 60,
          memo: "Local cafes",
        },
        {
          tripId: trip.id,
          category: "TRANSPORT",
          amount: 45,
          memo: "Cab share",
        },
      ],
    });
  }

  await prisma.revenueEvent.deleteMany({
    where: { label: { contains: "Planner Pro (demo)" } },
  });
  await prisma.revenueEvent.createMany({
    data: [
      {
        label: "Planner Pro (demo)",
        amount: 199,
        occurredAt: new Date(Date.now() - 86400000 * 5),
      },
      {
        label: "Planner Pro (demo)",
        amount: 199,
        occurredAt: new Date(Date.now() - 86400000 * 2),
      },
    ],
  });

  console.log("Seed complete. Admin:", adminEmail);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
