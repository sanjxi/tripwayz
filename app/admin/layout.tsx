import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return (
    <div className="mesh-gradient min-h-screen">
      <header className="border-b border-white/10 bg-black/30 px-6 py-4 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <Link href="/admin" className="text-lg font-semibold text-white">
            TripWayz Admin
          </Link>
          <nav className="flex gap-4 text-sm text-muted-foreground">
            <Link href="/admin" className="hover:text-white">
              Overview
            </Link>
            <Link href="/admin/users" className="hover:text-white">
              Users
            </Link>
            <Link href="/admin/trips" className="hover:text-white">
              Trips
            </Link>
            <Link href="/admin/packages" className="hover:text-white">
              Packages
            </Link>
            <Link href="/dashboard" className="hover:text-cyan-300">
              Exit
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
