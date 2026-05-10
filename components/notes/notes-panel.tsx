"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import type { Note } from "@prisma/client";
import { saveNote, deleteNote } from "@/actions/note-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NotesPanel({
  tripId,
  notes,
  tripStart,
}: {
  tripId: string;
  notes: Note[];
  tripStart: Date;
}) {
  const router = useRouter();
  const [day, setDay] = useState(format(tripStart, "yyyy-MM-dd"));
  const [body, setBody] = useState("");
  const [mood, setMood] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await saveNote({
      tripId,
      dayDate: new Date(day),
      body,
      mood: mood || undefined,
      imageUrls: [],
    });
    setBody("");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="space-y-3">
        <Input type="date" value={day} onChange={(e) => setDay(e.target.value)} />
        <Input placeholder="Mood (optional)" value={mood} onChange={(e) => setMood(e.target.value)} />
        <textarea
          className="min-h-[120px] w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm dark:bg-black/30"
          placeholder="Daily memories…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <Button type="submit">Save journal entry</Button>
      </form>
      <ul className="space-y-3 text-sm">
        {notes.map((n) => (
          <li
            key={n.id}
            className="rounded-xl border border-white/10 bg-white/5 p-3 dark:bg-black/25"
          >
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {format(n.dayDate, "MMM d, yyyy")}
              </span>
              <Button
                type="button"
                variant="ghost"
                className="h-8 text-red-400"
                onClick={() => void deleteNote(n.id, tripId).then(() => router.refresh())}
              >
                Delete
              </Button>
            </div>
            {n.mood && <p className="text-xs text-purple-300">Mood: {n.mood}</p>}
            <p className="mt-2 whitespace-pre-wrap">{n.body}</p>
            {n.imageUrls.length > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                {n.imageUrls.length} image URL(s) attached
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
