import Link from "next/link";
import type { Metadata } from "next";
import { GlassCard } from "@/components/ui/glass-card";
import { ForgotForm } from "@/components/auth/forgot-form";

export const metadata: Metadata = {
  title: "Forgot password",
};

export default function ForgotPasswordPage() {
  return (
    <GlassCard className="w-full max-w-md border-white/20">
      <h1 className="text-2xl font-bold">Reset password</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        We&apos;ll email you a secure link to choose a new password.
      </p>
      <div className="mt-8">
        <ForgotForm />
      </div>
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="text-cyan-400 hover:underline">
          Back to login
        </Link>
      </p>
    </GlassCard>
  );
}
