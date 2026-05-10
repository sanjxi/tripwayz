"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  CalendarDays,
  MapPin,
  Wallet,
  Bot,
  Globe2,
  ChevronRight,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const features = [
  {
    title: "Rich itineraries",
    desc: "Day-by-day planning with timeline, calendar, and drag-and-drop activities.",
    icon: CalendarDays,
  },
  {
    title: "Live maps & weather",
    desc: "Visual routes, conditions, and smarter packing decisions.",
    icon: MapPin,
  },
  {
    title: "Budget intelligence",
    desc: "Track spend, forecast totals, and get over-budget alerts.",
    icon: Wallet,
  },
  {
    title: "Travel assistant",
    desc: "Chat with TripWayz to tweak plans and discover gems.",
    icon: Bot,
  },
];

const testimonials = [
  {
    quote:
      "TripWayz turned a chaotic group weekend into a crisp 3-day story we still talk about.",
    name: "Aisha K.",
    role: "Product lead",
  },
  {
    quote:
      "The glass UI is gorgeous, but the budget charts actually changed how we travel.",
    name: "Marcus T.",
    role: "Consultant",
  },
];

const faqs = [
  {
    q: "Does TripWayz replace a travel agent?",
    a: "It gives you structured tools—trips, itineraries, budgets, and sharing—so you stay in control end-to-end.",
  },
  {
    q: "Can I share trips publicly?",
    a: "Yes — generate read-only links and let friends copy your itinerary as a template.",
  },
  {
    q: "Is my data secure?",
    a: "Sessions use secure cookies, Zod validation on every mutation, and optional rate limits.",
  },
];

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          <span className="rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 px-2 py-1 text-white shadow-lg">
            TW
          </span>
          TripWayz
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/login"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Log in
          </Link>
          <Button asChild className="hidden sm:inline-flex">
            <Link href="/signup">Get started</Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 px-4 pb-24 pt-8 md:grid-cols-2 md:items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-wide text-cyan-200 backdrop-blur dark:text-cyan-100">
            <Globe2 className="h-3.5 w-3.5" />
            Smart travel OS
          </p>
          <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight md:text-5xl lg:text-6xl">
            Plan Smarter.{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-purple-300 to-cyan-300 bg-clip-text text-transparent">
              Travel Better.
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            TripWayz blends premium SaaS design with practical planning —
            itineraries, budgets, maps, packing, notes, and optional chat help when you need it.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button asChild>
              <Link href="/signup">
                Start planning free
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/login">View dashboard</Link>
            </Button>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <GlassCard className="relative overflow-hidden border-white/20">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 via-transparent to-cyan-500/20" />
            <div className="relative space-y-4">
              <p className="text-sm font-medium text-cyan-200">Sample itinerary</p>
              <div className="rounded-xl border border-white/10 bg-black/20 p-4 font-mono text-xs text-slate-200">
                <p className="text-purple-300">Day 2 · Ooty</p>
                <p>09:00 Doddabetta sunrise viewpoint</p>
                <p>12:30 Local veg thali · ₹220</p>
                <p>15:00 Tea estate walk + tasting</p>
                <p className="text-cyan-300">Est. spend: ₹4,200 / day</p>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-bold">Built for modern travelers</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">
          Every module is connected — trips, itineraries, budgets, and shared links stay in sync.
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <GlassCard className="h-full border-white/15 transition-transform hover:-translate-y-1">
                <f.icon className="mb-3 h-8 w-8 text-cyan-400" />
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-bold">Loved by weekend explorers</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {testimonials.map((t) => (
            <GlassCard key={t.name} className="border-white/15">
              <p className="text-lg leading-relaxed text-foreground/90">&ldquo;{t.quote}&rdquo;</p>
              <p className="mt-4 text-sm font-medium text-cyan-300">{t.name}</p>
              <p className="text-xs text-muted-foreground">{t.role}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16">
        <h2 className="text-center text-3xl font-bold">FAQ</h2>
        <div className="mt-8 space-y-4">
          {faqs.map((f) => (
            <GlassCard key={f.q} className="border-white/15">
              <h3 className="font-semibold">{f.q}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10 bg-black/20 py-10 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} TripWayz. Plan smarter. Travel better.</p>
        <div className="mt-4 flex justify-center gap-6">
          <Link href="/login" className="hover:text-cyan-300">
            Login
          </Link>
          <Link href="/signup" className="hover:text-cyan-300">
            Sign up
          </Link>
        </div>
      </footer>
    </div>
  );
}
