import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TripWayz — Plan Smarter. Travel Better.",
  description:
    "Premium smart travel planning with AI itineraries, budgets, maps, and collaboration.",
};

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="mesh-gradient min-h-screen">{children}</div>;
}
