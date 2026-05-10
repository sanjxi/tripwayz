import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Login",
};

export default function LoginPage() {
  return (
    <GlassCard className="w-full max-w-md border-white/20">
      <h1 className="text-2xl font-bold">Welcome back</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Sign in to continue planning smarter trips.
      </p>
      <div className="mt-8">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
          <LoginForm />
        </Suspense>
      </div>
      <p className="mt-6 text-center text-xs text-muted-foreground">
        Staff admin? After signing in, open the{" "}
        <Link href="/admin" className="text-cyan-400 hover:underline">
          Admin console
        </Link>{" "}
        for analytics and to manage package trip templates.
      </p>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        No account?{" "}
        <Link href="/signup" className="text-cyan-400 hover:underline">
          Sign up
        </Link>
      </p>
      <p className="mt-2 text-center text-sm">
        <Link href="/forgot-password" className="text-muted-foreground hover:text-foreground">
          Forgot password?
        </Link>
      </p>
    </GlassCard>
  );
}
