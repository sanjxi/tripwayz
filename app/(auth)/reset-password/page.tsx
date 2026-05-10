import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { ResetForm } from "@/components/auth/reset-form";

export const metadata: Metadata = {
  title: "Reset password",
};

export default function ResetPasswordPage() {
  return (
    <GlassCard className="w-full max-w-md border-white/20">
      <h1 className="text-2xl font-bold">Choose a new password</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Enter a strong password you haven&apos;t used elsewhere.
      </p>
      <div className="mt-8">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
          <ResetForm />
        </Suspense>
      </div>
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="text-cyan-400 hover:underline">
          Back to login
        </Link>
      </p>
    </GlassCard>
  );
}
