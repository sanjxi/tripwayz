import { auth } from "@/auth";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { UserMenu } from "@/components/layout/user-menu";
import { GlassCard } from "@/components/ui/glass-card";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const user = session?.user;

  return (
    <div className="mesh-gradient min-h-screen">
      <div className="flex min-h-screen">
        <AppSidebar isAdmin={user?.role === "ADMIN"} />
        <div className="flex min-h-screen flex-1 flex-col pt-14 md:pt-0">
          <header className="sticky top-0 z-30 hidden items-center justify-end gap-4 border-b border-white/10 bg-background/40 px-6 py-3 backdrop-blur-xl md:flex">
            <GlassCard className="max-w-xs border-0 p-0 shadow-none">
              <UserMenu email={user?.email} isAdmin={user?.role === "ADMIN"} />
            </GlassCard>
          </header>
          <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
        </div>
      </div>
      <div className="fixed bottom-4 right-4 z-50 md:hidden">
        <GlassCard className="border-0 p-3">
          <UserMenu email={user?.email} isAdmin={user?.role === "ADMIN"} />
        </GlassCard>
      </div>
    </div>
  );
}
