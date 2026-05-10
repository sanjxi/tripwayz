"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/ui/glass-card";

export function CurrencyConverter() {
  const [amount, setAmount] = useState("100");
  const [rate, setRate] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/fx?from=USD&to=EUR")
      .then((r) => r.json())
      .then((d) => {
        const r1 = d?.rates?.EUR;
        if (typeof r1 === "number") setRate(r1);
      })
      .catch(() => setRate(0.92));
  }, []);

  const n = Number(amount) || 0;
  const converted = rate != null ? (n * rate).toFixed(2) : "—";

  return (
    <GlassCard className="border-white/15">
      <h3 className="font-semibold">Currency</h3>
      <p className="mt-1 text-xs text-muted-foreground">USD → EUR (Frankfurter API)</p>
      <div className="mt-3 flex gap-2">
        <Input value={amount} onChange={(e) => setAmount(e.target.value)} />
      </div>
      <p className="mt-2 text-sm">
        ≈ <span className="font-mono text-cyan-300">{converted} EUR</span>
      </p>
    </GlassCard>
  );
}
