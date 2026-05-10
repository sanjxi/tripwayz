"use client";

import { useRouter } from "next/navigation";
import type { WishlistItem } from "@prisma/client";
import { removeWishlistItem } from "@/actions/wishlist-actions";
import { Button } from "@/components/ui/button";

export function WishlistList({ items }: { items: WishlistItem[] }) {
  const router = useRouter();
  return (
    <ul className="space-y-2">
      {items.map((w) => (
        <li
          key={w.id}
          className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm dark:bg-black/25"
        >
          {w.placeName}
          <Button
            type="button"
            variant="ghost"
            className="h-8 text-red-400"
            onClick={() => void removeWishlistItem(w.id).then(() => router.refresh())}
          >
            Remove
          </Button>
        </li>
      ))}
      {items.length === 0 && (
        <li className="text-muted-foreground">Your saved places will appear here.</li>
      )}
    </ul>
  );
}
