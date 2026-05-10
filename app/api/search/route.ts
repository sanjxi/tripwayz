import { NextRequest } from "next/server";
import cities from "@/data/cities.json";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").toLowerCase();
  const budget = req.nextUrl.searchParams.get("budget");
  const minRating = Number(req.nextUrl.searchParams.get("minRating") ?? 0);
  const minPop = Number(req.nextUrl.searchParams.get("minPopularity") ?? 0);

  let out = cities.filter((c) => c.name.toLowerCase().includes(q));
  if (budget) out = out.filter((c) => c.budget === budget);
  if (minRating) out = out.filter((c) => c.rating >= minRating);
  if (minPop) out = out.filter((c) => c.popularity >= minPop);
  return Response.json({ results: out.slice(0, 20) });
}
