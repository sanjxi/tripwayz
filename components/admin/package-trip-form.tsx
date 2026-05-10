"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/ui/glass-card";
import {
  createPackageTrip,
  getRandomPackageCoverUrl,
  updatePackageTrip,
} from "@/actions/package-admin-actions";
import type { PackageTrip } from "@prisma/client";

const STYLES = ["RELAXED", "MODERATE", "PACKED", "LUXURY", "BUDGET"] as const;
const TRANS = ["WALKING", "PUBLIC", "CAR", "FLIGHT", "MIXED"] as const;

type Props =
  | { mode: "create" }
  | { mode: "edit"; pkg: PackageTrip };

export function PackageTripForm(props: Props) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const p = props.mode === "edit" ? props.pkg : null;

  const [slug, setSlug] = useState(p?.slug ?? "");
  const [title, setTitle] = useState(p?.title ?? "");
  const [destination, setDestination] = useState(p?.destination ?? "");
  const [summary, setSummary] = useState(p?.summary ?? "");
  const [durationDays, setDurationDays] = useState(String(p?.durationDays ?? 5));
  const [suggestedBudget, setSuggestedBudget] = useState(
    p?.suggestedBudget != null ? String(Number(p.suggestedBudget)) : "",
  );
  const [highlightsText, setHighlightsText] = useState(
    p?.highlights?.join("\n") ?? "",
  );
  const [interestsText, setInterestsText] = useState(
    p?.interests?.join(", ") ?? "",
  );
  const [travelStyle, setTravelStyle] = useState(p?.travelStyle ?? "MODERATE");
  const [transportPref, setTransportPref] = useState(p?.transportPref ?? "MIXED");
  const [coverImageUrl, setCoverImageUrl] = useState(p?.coverImageUrl ?? "");
  const [sortOrder, setSortOrder] = useState(String(p?.sortOrder ?? 100));
  const [active, setActive] = useState(p?.active ?? true);

  async function fillRandomImage() {
    const seed = slug.trim() || title.trim() || `pkg-${Date.now()}`;
    start(async () => {
      const r = await getRandomPackageCoverUrl(seed);
      setCoverImageUrl(r.url);
      toast.success("Filled with a random placeholder image");
    });
  }

  function submit() {
    const payload = {
      slug,
      title,
      destination,
      summary,
      durationDays,
      suggestedBudget: suggestedBudget || undefined,
      highlightsText,
      interestsText,
      travelStyle,
      transportPref,
      coverImageUrl,
      sortOrder,
      active,
    };
    start(async () => {
      const res =
        props.mode === "create"
          ? await createPackageTrip(payload)
          : await updatePackageTrip(props.pkg.id, payload);
      if ("error" in res && res.error) {
        const e = res.error as Record<string, string[] | undefined>;
        const first = Object.values(e).flat()[0];
        toast.error(first ?? "Check the form");
        return;
      }
      toast.success(props.mode === "create" ? "Package created" : "Saved");
      router.push("/admin/packages");
      router.refresh();
    });
  }

  return (
    <GlassCard className="border-white/15">
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm text-muted-foreground">URL slug</label>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              placeholder="e.g. kyoto-food-week"
              disabled={props.mode === "edit"}
              className={props.mode === "edit" ? "opacity-80" : ""}
            />
            {props.mode === "edit" && (
              <p className="mt-1 text-xs text-muted-foreground">Slug cannot be changed.</p>
            )}
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Sort order</label>
            <Input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="text-sm text-muted-foreground">Title</label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="text-sm text-muted-foreground">Main destination</label>
          <Input value={destination} onChange={(e) => setDestination(e.target.value)} />
        </div>
        <div>
          <label className="text-sm text-muted-foreground">Summary</label>
          <textarea
            className="min-h-[100px] w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm dark:bg-black/30"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm text-muted-foreground">Duration (days)</label>
            <Input
              type="number"
              min={1}
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Suggested budget (USD)</label>
            <Input
              type="number"
              min={0}
              step="1"
              value={suggestedBudget}
              onChange={(e) => setSuggestedBudget(e.target.value)}
              placeholder="optional"
            />
          </div>
        </div>
        <div>
          <label className="text-sm text-muted-foreground">Highlights (one per line or comma)</label>
          <textarea
            className="min-h-[72px] w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm dark:bg-black/30"
            value={highlightsText}
            onChange={(e) => setHighlightsText(e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm text-muted-foreground">Interests (comma-separated IDs, e.g. food, nature)</label>
          <Input value={interestsText} onChange={(e) => setInterestsText(e.target.value)} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm text-muted-foreground">Travel style</label>
            <select
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm dark:bg-black/30"
              value={travelStyle}
              onChange={(e) => setTravelStyle(e.target.value as typeof travelStyle)}
            >
              {STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Transport</label>
            <select
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm dark:bg-black/30"
              value={transportPref}
              onChange={(e) => setTransportPref(e.target.value as typeof transportPref)}
            >
              {TRANS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-0 flex-1">
              <label className="text-sm text-muted-foreground">Cover image URL</label>
              <Input
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="https://…"
              />
            </div>
            <Button type="button" variant="outline" onClick={fillRandomImage} disabled={busy}>
              Random image
            </Button>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Uses picsum.photos with your slug or title as seed — looks random but stays stable for the same seed.
          </p>
          {coverImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverImageUrl}
              alt=""
              className="mt-3 max-h-40 w-full max-w-md rounded-xl border border-white/10 object-cover"
            />
          ) : null}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="rounded border-white/30"
          />
          Active (shown on dashboard)
        </label>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="button" onClick={submit} disabled={busy}>
          {busy ? "Saving…" : props.mode === "create" ? "Create package" : "Save changes"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.push("/admin/packages")}>
          Cancel
        </Button>
      </div>
    </GlassCard>
  );
}
