"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MapPinned,
  Plane,
  Settings,
  PanelLeft,
  Heart,
  History,
  Shield,
  Menu,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/cn";
import { useSidebar } from "@/store/use-sidebar";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/trips", label: "My Trips", icon: Plane },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/history", label: "Travel history", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppSidebar({
  isAdmin,
}: {
  isAdmin?: boolean;
}) {
  const pathname = usePathname();
  const { openMobile, setOpenMobile, collapsed, toggleCollapsed } =
    useSidebar();

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <nav className={cn("flex flex-col gap-1", mobile && "px-4 pb-6")}>
      {nav.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            onClick={() => mobile && setOpenMobile(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
              active
                ? "bg-gradient-to-r from-indigo-600/80 to-cyan-600/50 text-white shadow-lg"
                : "text-muted-foreground hover:bg-white/10 hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{label}</span>}
          </Link>
        );
      })}
      {isAdmin && (
        <Link
          href="/admin"
          onClick={() => mobile && setOpenMobile(false)}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
            pathname.startsWith("/admin")
              ? "bg-purple-600/80 text-white"
              : "text-purple-300 hover:bg-white/10",
          )}
        >
          <Shield className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Admin</span>}
        </Link>
      )}
    </nav>
  );

  return (
    <>
      <aside
        className={cn(
          "relative hidden h-screen shrink-0 border-r border-white/10 bg-white/5 backdrop-blur-xl transition-all duration-300 dark:bg-black/30 md:flex md:flex-col",
          collapsed ? "w-[72px]" : "w-60",
        )}
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-white/10 px-3">
          <Link href="/dashboard" className="flex items-center gap-2 px-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-lg">
              <MapPinned className="h-5 w-5 text-white" />
            </div>
            {!collapsed && (
              <span className="bg-gradient-to-r from-indigo-200 to-cyan-200 bg-clip-text font-semibold text-transparent">
                TripWayz
              </span>
            )}
          </Link>
          <Button
            type="button"
            variant="ghost"
            className="hidden h-8 w-8 p-0 md:inline-flex"
            onClick={toggleCollapsed}
            aria-label="Toggle sidebar"
          >
            <PanelLeft className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <NavLinks />
        </div>
        <div className="border-t border-white/10 p-3">
          <div className="flex items-center justify-center gap-2">
            <ThemeToggle />
          </div>
        </div>
      </aside>

      <div className="fixed left-0 right-0 top-0 z-40 flex h-14 items-center justify-between border-b border-white/10 bg-background/80 px-4 backdrop-blur-md md:hidden">
        <Link href="/dashboard" className="font-semibold text-foreground">
          TripWayz
        </Link>
        <Button
          type="button"
          variant="ghost"
          className="h-9 w-9 p-0"
          onClick={() => setOpenMobile(!openMobile)}
          aria-label="Menu"
        >
          {openMobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      <AnimatePresence>
        {openMobile && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed inset-x-0 top-14 z-40 border-b border-white/10 bg-background/95 pb-4 pt-2 backdrop-blur-xl md:hidden"
          >
            <NavLinks mobile />
            <div className="mt-4 flex justify-center px-4">
              <ThemeToggle />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
