"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, MapPin, Calendar, Compass, ClipboardList } from "lucide-react";
import { tripFormSchema, type TripFormInput } from "@/lib/validations/trip";
import { createTrip, updateTrip, uploadTripCover } from "@/actions/trip-actions";
import { TRIP_INTEREST_OPTIONS } from "@/lib/trip-interests";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/ui/glass-card";
import { TripApproxBanner } from "@/components/trips/trip-approx-banner";
import { cn } from "@/lib/cn";

type TripFormProps = {
  tripId?: string;
  defaultValues?: Partial<TripFormInput>;
  /** Shown after successful create (not used when editing). */
  createSuccessMessage?: string;
};

const STEP_FIELDS: (keyof TripFormInput)[][] = [
  ["title", "destination"],
  ["startDate", "endDate", "travelers"],
  [],
  ["travelStyle", "transportPref"],
];

const STEP_META = [
  { title: "Places & route", icon: MapPin, desc: "Where you’re going and any stops along the way." },
  { title: "Dates & group", icon: Calendar, desc: "Trip length, travelers, and approximate budget." },
  { title: "Sightseeing", icon: Compass, desc: "Themes and must-see ideas — we’ll seed your itinerary." },
  { title: "Details", icon: ClipboardList, desc: "Travel style, transport, food, notes — then save." },
];

export function TripForm({
  tripId,
  defaultValues,
  createSuccessMessage,
}: TripFormProps) {
  const router = useRouter();
  const wizard = !tripId;
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<TripFormInput>({
    resolver: zodResolver(tripFormSchema) as Resolver<TripFormInput>,
    defaultValues: {
      title: defaultValues?.title ?? "",
      destination: defaultValues?.destination ?? "",
      startingCity: defaultValues?.startingCity ?? "",
      stopsCities: defaultValues?.stopsCities ?? "",
      sightseeingNotes: defaultValues?.sightseeingNotes ?? "",
      startDate: defaultValues?.startDate
        ? new Date(defaultValues.startDate)
        : new Date(),
      endDate: defaultValues?.endDate
        ? new Date(defaultValues.endDate)
        : new Date(Date.now() + 86400000 * 2),
      budget: defaultValues?.budget ?? undefined,
      travelers: defaultValues?.travelers ?? 2,
      notes: defaultValues?.notes ?? "",
      interests: defaultValues?.interests ?? [],
      travelStyle: defaultValues?.travelStyle ?? "MODERATE",
      transportPref: defaultValues?.transportPref ?? "MIXED",
      foodPrefs: defaultValues?.foodPrefs ?? "",
      coverImageUrl: defaultValues?.coverImageUrl ?? "",
      packageTripId: defaultValues?.packageTripId ?? "",
    },
  });

  const startDate = watch("startDate");
  const endDate = watch("endDate");
  const budget = watch("budget");
  const travelers = watch("travelers");
  const destination = watch("destination");
  const startingCity = watch("startingCity");
  const stopsCities = watch("stopsCities");
  const interests = watch("interests") ?? [];

  function toggleInterest(id: string) {
    const next = interests.includes(id)
      ? interests.filter((i) => i !== id)
      : [...interests, id];
    setValue("interests", next, { shouldDirty: true });
  }

  async function goNext() {
    const fields = STEP_FIELDS[step];
    if (fields.length > 0) {
      const ok = await trigger(fields, { shouldFocus: true });
      if (!ok) return;
    }
    setStep((s) => Math.min(s + 1, STEP_META.length - 1));
  }

  function goBack() {
    setStep((s) => Math.max(0, s - 1));
  }

  async function onSubmit(data: TripFormInput) {
    setLoading(true);
    const payload = {
      ...data,
      coverImageUrl: data.coverImageUrl || null,
    };
    const res = tripId ? await updateTrip(tripId, payload) : await createTrip(payload);
    setLoading(false);
    if ("error" in res && res.error) {
      toast.error("Please fix the highlighted fields.");
      return;
    }
    toast.success(tripId ? "Trip updated" : "Trip created with cities & sightseeing placeholders");
    const id = tripId ?? ("tripId" in res ? res.tripId : undefined);
    if (id) router.push(`/trips/${id}`);
    router.refresh();
  }

  async function onCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !tripId) return;
    const fd = new FormData();
    fd.set("tripId", tripId);
    fd.set("file", file);
    const res = await uploadTripCover(fd);
    if ("error" in res) toast.error(res.error as string);
    else toast.success("Cover updated");
    router.refresh();
  }

  const approx = (
    <TripApproxBanner
      startDate={startDate}
      endDate={endDate}
      budget={budget === undefined || budget === null || Number.isNaN(Number(budget)) ? null : Number(budget)}
      travelers={travelers === undefined ? null : Number(travelers)}
      destination={destination}
      startingCity={startingCity}
      stopsCities={stopsCities}
    />
  );

  const interestGrid = (
    <div className="grid gap-2 sm:grid-cols-2">
      {TRIP_INTEREST_OPTIONS.map((opt) => {
        const on = interests.includes(opt.id);
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => toggleInterest(opt.id)}
            className={cn(
              "rounded-xl border px-3 py-2.5 text-left text-sm transition-colors",
              on
                ? "border-cyan-400/60 bg-cyan-500/15 text-foreground"
                : "border-white/15 bg-white/5 text-muted-foreground hover:border-white/25",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );

  const fieldsPlaces = (
    <div className="space-y-4">
      <div>
        <label className="text-sm text-muted-foreground">Trip title</label>
        <Input {...register("title")} placeholder="e.g. Spring Japan loop" />
        {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>}
      </div>
      <div>
        <label className="text-sm text-muted-foreground">Departing from (city / home base)</label>
        <Input {...register("startingCity")} placeholder="e.g. San Francisco, London Heathrow area" />
      </div>
      <div>
        <label className="text-sm text-muted-foreground">Main destination</label>
        <Input {...register("destination")} placeholder="Primary city or region" />
        {errors.destination && (
          <p className="mt-1 text-xs text-red-400">{errors.destination.message}</p>
        )}
      </div>
      <div>
        <label className="text-sm text-muted-foreground">Other cities along the route</label>
        <textarea
          className="min-h-[88px] w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm dark:bg-black/30"
          {...register("stopsCities")}
          placeholder="Comma or new line: Kyoto, Osaka&#10;Or: day trip to Nara"
        />
        <p className="mt-1 text-xs text-muted-foreground">
          We add these as stops on your map route (deduped automatically).
        </p>
      </div>
    </div>
  );

  const fieldsDates = (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm text-muted-foreground">Start date</label>
          <Input type="date" {...register("startDate", { valueAsDate: true })} />
        </div>
        <div>
          <label className="text-sm text-muted-foreground">End date</label>
          <Input type="date" {...register("endDate", { valueAsDate: true })} />
          {errors.endDate && (
            <p className="mt-1 text-xs text-red-400">{errors.endDate.message}</p>
          )}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm text-muted-foreground">Number of travelers</label>
          <Input type="number" min={1} {...register("travelers", { valueAsNumber: true })} />
          {errors.travelers && (
            <p className="mt-1 text-xs text-red-400">{errors.travelers.message}</p>
          )}
        </div>
        <div>
          <label className="text-sm text-muted-foreground">Approx. total budget (optional)</label>
          <Input type="number" step="0.01" min={0} {...register("budget", { valueAsNumber: true })} />
        </div>
      </div>
      {approx}
    </div>
  );

  const fieldsSightseeing = (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium text-foreground">Sightseeing themes</label>
        <p className="mb-2 text-xs text-muted-foreground">
          Pick what matters — we’ll mention these in your starter day plans.
        </p>
        {interestGrid}
      </div>
      <div>
        <label className="text-sm text-muted-foreground">Must-see spots & ideas</label>
        <textarea
          className="min-h-[120px] w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm dark:bg-black/30"
          {...register("sightseeingNotes")}
          placeholder="One per line or comma-separated: Fushimi Inari, teamLab, ramen alley in Dotonbori…"
        />
      </div>
    </div>
  );

  const fieldsFinal = (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm text-muted-foreground">Travel style</label>
          <select
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm dark:bg-black/30"
            {...register("travelStyle")}
          >
            {(["RELAXED", "MODERATE", "PACKED", "LUXURY", "BUDGET"] as const).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm text-muted-foreground">Transport preference</label>
          <select
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm dark:bg-black/30"
            {...register("transportPref")}
          >
            {(["WALKING", "PUBLIC", "CAR", "FLIGHT", "MIXED"] as const).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="text-sm text-muted-foreground">Food preferences</label>
        <Input {...register("foodPrefs")} placeholder="Dietary needs, cuisines to try…" />
      </div>
      <div>
        <label className="text-sm text-muted-foreground">Trip notes</label>
        <textarea
          className="min-h-[100px] w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm dark:bg-black/30"
          {...register("notes")}
        />
      </div>
      <div>
        <label className="text-sm text-muted-foreground">Cover image URL</label>
        <Input {...register("coverImageUrl")} placeholder="https://…" />
      </div>
      {tripId && (
        <div>
          <label className="text-sm text-muted-foreground">Upload cover (Supabase)</label>
          <Input type="file" accept="image/*" onChange={onCoverChange} />
        </div>
      )}
    </div>
  );

  if (!wizard) {
    return (
      <GlassCard className="border-white/15">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <input type="hidden" {...register("packageTripId")} />
          <section>
            <h3 className="mb-3 text-sm font-semibold text-cyan-300">Places & route</h3>
            {fieldsPlaces}
          </section>
          <section>
            <h3 className="mb-3 text-sm font-semibold text-cyan-300">Dates & group</h3>
            {fieldsDates}
          </section>
          <section>
            <h3 className="mb-3 text-sm font-semibold text-cyan-300">Sightseeing</h3>
            {fieldsSightseeing}
          </section>
          <section>
            <h3 className="mb-3 text-sm font-semibold text-cyan-300">Details</h3>
            {fieldsFinal}
          </section>
          <Button type="submit" disabled={loading}>
            {loading ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </GlassCard>
    );
  }

  const Icon = STEP_META[step].icon;

  return (
    <GlassCard className="border-white/15">
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {STEP_META.map((m, i) => (
          <button
            key={m.title}
            type="button"
            onClick={() => {
              if (i <= step) setStep(i);
            }}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium transition-colors",
              i === step
                ? "bg-gradient-to-r from-indigo-600 to-cyan-600 text-white"
                : i < step
                  ? "bg-white/10 text-muted-foreground hover:bg-white/15"
                  : "bg-white/5 text-muted-foreground hover:bg-white/10",
            )}
          >
            {i + 1}. {m.title}
          </button>
        ))}
      </div>

      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
          <Icon className="h-5 w-5 text-cyan-300" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">{STEP_META[step].title}</h2>
          <p className="text-sm text-muted-foreground">{STEP_META[step].desc}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <input type="hidden" {...register("packageTripId")} />
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            className="min-h-[280px]"
          >
            {step === 0 && fieldsPlaces}
            {step === 1 && fieldsDates}
            {step === 2 && fieldsSightseeing}
            {step === 3 && fieldsFinal}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex flex-wrap justify-between gap-3">
          <Button type="button" variant="outline" disabled={step === 0} onClick={goBack}>
            <ChevronLeft className="h-4 w-4" />
            Back
          </Button>
          {step < STEP_META.length - 1 ? (
            <Button type="button" onClick={goNext}>
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" disabled={loading}>
              {loading ? "Creating…" : "Create trip"}
            </Button>
          )}
        </div>
      </form>
    </GlassCard>
  );
}
