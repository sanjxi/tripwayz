"use client";

import {
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameMonth,
  startOfMonth,
} from "date-fns";

export function TripCalendar({
  start,
  end,
}: {
  start: Date;
  end: Date;
}) {
  const monthStart = startOfMonth(start);
  const monthEnd = endOfMonth(start);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const inTrip = (d: Date) => d >= start && d <= end;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 dark:bg-black/25">
      <p className="mb-3 text-sm font-medium text-cyan-200">
        Calendar · {format(start, "MMMM yyyy")}
      </p>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <span key={d}>{d}</span>
        ))}
        {days.map((d) => {
          const tripDay = inTrip(d);
          return (
            <div
              key={d.toISOString()}
              className={`rounded-lg py-2 ${
                tripDay
                  ? "bg-gradient-to-br from-indigo-600/80 to-cyan-600/60 font-semibold text-white"
                  : isSameMonth(d, start)
                    ? "text-foreground"
                    : "opacity-40"
              }`}
            >
              {format(d, "d")}
            </div>
          );
        })}
      </div>
    </div>
  );
}
