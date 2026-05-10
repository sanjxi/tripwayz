"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createActivity } from "@/actions/activity-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AddActivityForm({ tripId, dayIndex }: { tripId: string; dayIndex: number }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    await createActivity({ tripId, title: title.trim(), dayIndex });
    setTitle("");
    setLoading(false);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap gap-2">
      <Input
        placeholder={`Add activity for day ${dayIndex + 1}`}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="max-w-md"
      />
      <Button type="submit" disabled={loading}>
        Add
      </Button>
    </form>
  );
}
