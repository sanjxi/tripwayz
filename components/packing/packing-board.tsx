"use client";

import { useRouter } from "next/navigation";
import {
  addPackingItem,
  togglePackingItem,
  deletePackingItem,
} from "@/actions/packing-actions";
import type { PackingItem } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export function PackingBoard({
  tripId,
  items,
}: {
  tripId: string;
  items: PackingItem[];
}) {
  const router = useRouter();
  const [cat, setCat] = useState("Essentials");
  const [label, setLabel] = useState("");

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!label.trim()) return;
    await addPackingItem({ tripId, category: cat, label: label.trim() });
    setLabel("");
    router.refresh();
  }

  const grouped = items.reduce<Record<string, PackingItem[]>>((acc, it) => {
    acc[it.category] = acc[it.category] ?? [];
    acc[it.category].push(it);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <form onSubmit={add} className="flex flex-wrap gap-2">
        <Input
          placeholder="Category"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="w-40"
        />
        <Input
          placeholder="Item"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="max-w-md"
        />
        <Button type="submit">Add</Button>
      </form>
      {Object.entries(grouped).map(([category, list]) => (
        <div key={category}>
          <h4 className="mb-2 text-sm font-semibold text-cyan-200">{category}</h4>
          <ul className="space-y-2">
            {list.map((it) => (
              <li
                key={it.id}
                className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm dark:bg-black/25"
              >
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={it.done}
                    onChange={() => {
                      void togglePackingItem(it.id, tripId).then(() => router.refresh());
                    }}
                  />
                  <span className={it.done ? "line-through text-muted-foreground" : ""}>
                    {it.label}
                  </span>
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  className="h-8 text-red-400"
                  onClick={() =>
                    void deletePackingItem(it.id, tripId).then(() => router.refresh())
                  }
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {items.length === 0 && (
        <p className="text-sm text-muted-foreground">No packing items yet.</p>
      )}
    </div>
  );
}
