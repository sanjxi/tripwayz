"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deletePackageTrip } from "@/actions/package-admin-actions";
import { Button } from "@/components/ui/button";

export function AdminDeletePackageButton({
  packageId,
  title,
}: {
  packageId: string;
  title: string;
}) {
  const router = useRouter();
  const [busy, start] = useTransition();

  return (
    <Button
      type="button"
      variant="ghost"
      disabled={busy}
      className="text-red-300 hover:bg-red-500/15 hover:text-red-200"
      onClick={() => {
        if (!window.confirm(`Delete package "${title}"? This cannot be undone.`)) return;
        start(async () => {
          await deletePackageTrip(packageId);
          toast.success("Package removed");
          router.refresh();
        });
      }}
    >
      Delete
    </Button>
  );
}
