-- CreateEnum
CREATE TYPE "TripAdminReview" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "Trip" ADD COLUMN "adminReview" "TripAdminReview" NOT NULL DEFAULT 'APPROVED';
ALTER TABLE "Trip" ADD COLUMN "adminReviewNote" TEXT;
ALTER TABLE "Trip" ADD COLUMN "reviewedAt" TIMESTAMP(3);
ALTER TABLE "Trip" ADD COLUMN "submittedForReviewAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "PackageTrip" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "durationDays" INTEGER NOT NULL,
    "suggestedBudget" DECIMAL(12,2),
    "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "interests" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "travelStyle" "TravelStyle" NOT NULL DEFAULT 'MODERATE',
    "transportPref" "TransportPreference" NOT NULL DEFAULT 'MIXED',
    "coverImageUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PackageTrip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PackageSelection" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "packageTripId" TEXT NOT NULL,
    "tripId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PackageSelection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PackageTrip_slug_key" ON "PackageTrip"("slug");

-- CreateIndex
CREATE INDEX "PackageTrip_active_sortOrder_idx" ON "PackageTrip"("active", "sortOrder");

-- CreateIndex
CREATE INDEX "PackageSelection_packageTripId_idx" ON "PackageSelection"("packageTripId");

-- CreateIndex
CREATE UNIQUE INDEX "PackageSelection_userId_packageTripId_key" ON "PackageSelection"("userId", "packageTripId");

-- CreateIndex
CREATE INDEX "Trip_adminReview_idx" ON "Trip"("adminReview");

-- AddForeignKey
ALTER TABLE "PackageSelection" ADD CONSTRAINT "PackageSelection_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PackageSelection" ADD CONSTRAINT "PackageSelection_packageTripId_fkey" FOREIGN KEY ("packageTripId") REFERENCES "PackageTrip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PackageSelection" ADD CONSTRAINT "PackageSelection_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE SET NULL ON UPDATE CASCADE;
