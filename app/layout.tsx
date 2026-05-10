import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";
import { cn } from "@/lib/cn";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: {
    default: "TripWayz — Plan Smarter. Travel Better.",
    template: "%s | TripWayz",
  },
  description:
    "Smart personalized travel planning with itineraries, budgets, maps, and AI assistance.",
  metadataBase: new URL(
    (() => {
      const raw = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
      // Guard: strip accidental "KEY=value" format (e.g. when Vercel env var
      // value was set to "NEXTAUTH_URL=https://…" instead of just the URL).
      const url = raw.includes("=") ? raw.split("=").slice(1).join("=") : raw;
      try { new URL(url); return url; } catch { return "http://localhost:3000"; }
    })()
  ),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          geistSans.variable,
          geistMono.variable,
          "min-h-screen font-sans antialiased",
        )}
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
