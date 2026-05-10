"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { adminDeleteTrip } from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";

export function AdminDeleteTripButton({ tripId }: { tripId: string }) {
  const router = useRouter();
  return (
    <Button
      type="button"
      variant="ghost"
      className="text-red-400"
      onClick={async () => {
        if (!confirm("Delete this trip?")) return;
        await adminDeleteTrip(tripId);
        toast.success("Trip removed");
        router.refresh();
      }}
    >
      Delete
    </Button>
  );
}
