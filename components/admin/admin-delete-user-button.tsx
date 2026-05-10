"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { adminDeleteUser } from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";

export function AdminDeleteUserButton({ userId }: { userId: string }) {
  const router = useRouter();
  return (
    <Button
      type="button"
      variant="ghost"
      className="text-red-400"
      onClick={async () => {
        if (!confirm("Delete this user and all related data?")) return;
        const r = await adminDeleteUser(userId);
        if ("error" in r) toast.error(r.error);
        else {
          toast.success("User deleted");
          router.refresh();
        }
      }}
    >
      Delete
    </Button>
  );
}
