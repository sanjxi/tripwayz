"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { copyTripFromShare } from "@/actions/trip-actions";
import { Button } from "@/components/ui/button";

export function CopyTripButton({ slug }: { slug: string }) {
  const router = useRouter();
  return (
    <Button
      type="button"
      onClick={async () => {
        const r = await copyTripFromShare(slug);
        if ("error" in r) {
          if (r.error === "UNAUTH") {
            toast.message("Sign in to copy this trip");
            router.push(`/login?callbackUrl=/share/${slug}`);
            return;
          }
          toast.error("Could not copy trip");
          return;
        }
        toast.success("Trip copied to your account");
        router.push(`/trips/${r.tripId}`);
      }}
    >
      Copy trip to my account
    </Button>
  );
}
