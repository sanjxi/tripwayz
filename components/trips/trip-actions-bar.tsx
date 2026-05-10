"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  createShareLink,
  duplicateTrip,
} from "@/actions/trip-actions";
import { emailTripItinerary } from "@/actions/email-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function TripActionsBar({ tripId }: { tripId: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        onClick={async () => {
          const r = await duplicateTrip(tripId);
          if ("error" in r) toast.error(r.error);
          else {
            toast.success("Trip duplicated");
            router.push(`/trips/${r.tripId}`);
          }
        }}
      >
        Duplicate
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={async () => {
          const r = await createShareLink(tripId);
          if ("error" in r) toast.error(r.error);
          else {
            const base = window.location.origin;
            setShareUrl(`${base}/share/${r.slug}`);
            toast.success("Share link ready");
          }
        }}
      >
        Share link
      </Button>
      {shareUrl && (
        <span className="w-full text-xs text-muted-foreground break-all">{shareUrl}</span>
      )}
      <div className="flex w-full max-w-md flex-wrap gap-2">
        <Input
          placeholder="Email itinerary"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
        />
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            if (!email) return;
            await emailTripItinerary(tripId, email);
            toast.success("Email sent (or logged in dev)");
          }}
        >
          Email
        </Button>
      </div>
    </div>
  );
}
