"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/ui/glass-card";

export function TravelChat({ tripId }: { tripId?: string }) {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>(
    [],
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!input.trim()) return;
    const next = [...messages, { role: "user" as const, content: input.trim() }];
    setMessages(next);
    setInput("");
    setLoading(true);
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: next, tripId }),
    });
    const data = await res.json().catch(() => ({ text: "Error" }));
    setLoading(false);
    setMessages([...next, { role: "assistant", content: data.text ?? "No response" }]);
  }

  return (
    <GlassCard className="border-white/15">
      <h3 className="font-semibold">Travel assistant</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Ask about destinations, tweaks, and pacing. Trip context loads when opened from a trip.
      </p>
      <div className="mt-4 max-h-72 space-y-2 overflow-y-auto rounded-xl border border-white/10 bg-black/20 p-3 text-sm">
        {messages.length === 0 && (
          <p className="text-muted-foreground">Start a conversation…</p>
        )}
        {messages.map((m, i) => (
          <p key={i} className={m.role === "user" ? "text-cyan-200" : "text-slate-200"}>
            <span className="font-medium">{m.role === "user" ? "You" : "TripWayz"}:</span>{" "}
            {m.content}
          </p>
        ))}
        {loading && <p className="text-muted-foreground">Thinking…</p>}
      </div>
      <div className="mt-3 flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about travel…"
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
        <Button type="button" onClick={send} disabled={loading}>
          Send
        </Button>
      </div>
    </GlassCard>
  );
}
