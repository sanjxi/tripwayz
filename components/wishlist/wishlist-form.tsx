"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addWishlistItem } from "@/actions/wishlist-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function WishlistForm() {
  const router = useRouter();
  const [place, setPlace] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!place.trim()) return;
    setLoading(true);
    await addWishlistItem({ placeName: place.trim() });
    setPlace("");
    setLoading(false);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="mb-6 flex gap-2">
      <Input
        placeholder="Save a destination to your wishlist"
        value={place}
        onChange={(e) => setPlace(e.target.value)}
      />
      <Button type="submit" disabled={loading}>
        Add
      </Button>
    </form>
  );
}
