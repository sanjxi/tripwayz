import Link from "next/link";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mesh-gradient flex min-h-screen flex-col items-center justify-center px-4 py-16">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <Link
        href="/"
        className="mb-8 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        ← Back to TripWayz
      </Link>
      {children}
    </div>
  );
}
