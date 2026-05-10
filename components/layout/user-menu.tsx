"use client";

import { signOut } from "next-auth/react";
import { LogOut, User } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function UserMenu({
  email,
  isAdmin,
}: {
  email?: string | null;
  isAdmin?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm dark:bg-black/20">
        <User className="h-4 w-4 text-cyan-400" />
        <span className="truncate text-muted-foreground">{email}</span>
      </div>
      {isAdmin && (
        <Link
          href="/admin"
          className="rounded-xl px-3 py-2 text-sm text-purple-300 hover:bg-white/10"
        >
          Admin dashboard
        </Link>
      )}
      <Button
        variant="outline"
        className="w-full justify-start gap-2"
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
      >
        <LogOut className="h-4 w-4" />
        Sign out
      </Button>
    </div>
  );
}
