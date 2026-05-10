"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const tabs = (id: string) =>
  [
    { href: `/trips/${id}`, label: "Overview" },
    { href: `/trips/${id}/itinerary`, label: "Itinerary" },
    { href: `/trips/${id}/budget`, label: "Budget" },
    { href: `/trips/${id}/packing`, label: "Packing" },
    { href: `/trips/${id}/notes`, label: "Journal" },
  ] as const;

export function TripTabs({ tripId }: { tripId: string }) {
  const pathname = usePathname();
  return (
    <div className="mb-6 flex flex-wrap gap-2 border-b border-white/10 pb-2">
      {tabs(tripId).map((t) => {
        const active = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              active
                ? "bg-white/15 text-white"
                : "text-muted-foreground hover:bg-white/10 hover:text-foreground",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
