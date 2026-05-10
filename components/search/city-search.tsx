"use client";

import { useEffect, useState } from "react";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/ui/glass-card";

type City = {
  name: string;
  country: string;
  budget: string;
  rating: number;
  popularity: number;
};

export function CitySearch() {
  const [q, setQ] = useState("");
  const debounced = useDebouncedValue(q, 350);
  const [results, setResults] = useState<City[]>([]);
  const [filters, setFilters] = useState({ budget: "", minRating: "", minPopularity: "" });

  useEffect(() => {
    const params = new URLSearchParams({ q: debounced });
    if (filters.budget) params.set("budget", filters.budget);
    if (filters.minRating) params.set("minRating", filters.minRating);
    if (filters.minPopularity) params.set("minPopularity", filters.minPopularity);
    fetch(`/api/search?${params}`)
      .then((r) => r.json())
      .then((d) => setResults(d.results ?? []))
      .catch(() => setResults([]));
  }, [debounced, filters]);

  return (
    <GlassCard className="border-white/15">
      <h3 className="font-semibold">City & destination search</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Debounced MVP search with budget, rating, and popularity filters.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-4">
        <Input placeholder="Search city…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select
          className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm dark:bg-black/30"
          value={filters.budget}
          onChange={(e) => setFilters((f) => ({ ...f, budget: e.target.value }))}
        >
          <option value="">Any budget</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <Input
          placeholder="Min rating"
          value={filters.minRating}
          onChange={(e) => setFilters((f) => ({ ...f, minRating: e.target.value }))}
        />
        <Input
          placeholder="Min popularity"
          value={filters.minPopularity}
          onChange={(e) => setFilters((f) => ({ ...f, minPopularity: e.target.value }))}
        />
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        {results.map((c) => (
          <li
            key={c.name}
            className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 dark:bg-black/20"
          >
            <span>
              {c.name}, {c.country}
            </span>
            <span className="text-muted-foreground">
              ★{c.rating} · pop {c.popularity} · {c.budget}
            </span>
          </li>
        ))}
        {results.length === 0 && (
          <li className="text-muted-foreground">No matches — try another query.</li>
        )}
      </ul>
    </GlassCard>
  );
}
