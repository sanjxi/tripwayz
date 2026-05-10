"use client";

import { differenceInCalendarDays } from "date-fns";
import { GlassCard } from "@/components/ui/glass-card";
import { mergeDestinationOrder } from "@/lib/trip-places";

type Props = {
  startDate?: Date | null;
  endDate?: Date | null;
  budget?: number | null;
  travelers?: number | null;
  destination?: string;
  startingCity?: string | null;
  stopsCities?: string | null;
};

export function TripApproxBanner({
  startDate,
  endDate,
  budget,
  travelers,
  destination,
  startingCity,
  stopsCities,
}: Props) {
  if (!startDate || !endDate || !destination?.trim()) return null;

  const days =
    differenceInCalendarDays(endDate, startDate) >= 0
      ? differenceInCalendarDays(endDate, startDate) + 1
      : 0;
  if (days <= 0) return null;

  const t = Math.max(1, travelers ?? 1);
  const b = budget != null && !Number.isNaN(budget) && budget > 0 ? budget : null;
  const route = mergeDestinationOrder(startingCity, stopsCities, destination);

  return (
    <GlassCard className="border border-cyan-500/25 bg-cyan-950/20">
      <p className="text-xs font-semibold uppercase tracking-wide text-cyan-300">
        Approximate overview
      </p>
      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
        <li>
          <span className="text-foreground">{days}</span> day{days !== 1 ? "s" : ""} on the road
          {t > 1 ? (
            <>
              {" "}
              · <span className="text-foreground">{t}</span> travelers
            </>
          ) : (
            ""
          )}
        </li>
        {route.length > 0 && (
          <li>
            Route sketch:{" "}
            <span className="font-medium text-foreground">{route.join(" → ")}</span>
          </li>
        )}
        {b != null && (
          <>
            <li>
              Total budget (approx.):{" "}
              <span className="font-medium text-cyan-200">${b.toLocaleString()}</span>
            </li>
            <li>
              ~${Math.round(b / days).toLocaleString()} / day · ~
              {Math.round(b / (days * t)).toLocaleString()} / person / day
            </li>
          </>
        )}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">
        Figures are estimates only — refine costs in the Budget tab.
      </p>
    </GlassCard>
  );
}
