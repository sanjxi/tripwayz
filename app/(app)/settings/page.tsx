import type { Metadata } from "next";
import { auth } from "@/auth";
import { GlassCard } from "@/components/ui/glass-card";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const session = await auth();
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-3xl font-bold">Settings</h1>
      <GlassCard className="border-white/15">
        <h2 className="font-semibold">Account</h2>
        <p className="mt-2 text-sm text-muted-foreground">Email: {session?.user?.email}</p>
        <p className="text-sm text-muted-foreground">Role: {session?.user?.role}</p>
      </GlassCard>
      <GlassCard className="border-white/15">
        <h2 className="font-semibold">Language</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Preference is stored in a cookie for UI labels (pattern for i18n expansion).
        </p>
        <div className="mt-4">
          <LocaleSwitcher />
        </div>
      </GlassCard>
    </div>
  );
}
