import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const from = req.nextUrl.searchParams.get("from") ?? "USD";
  const to = req.nextUrl.searchParams.get("to") ?? "EUR";
  try {
    const res = await fetch(
      `https://api.frankfurter.app/latest?from=${from}&to=${to}`,
      { next: { revalidate: 3600 } },
    );
    const data = await res.json();
    return Response.json(data);
  } catch {
    return Response.json({ rates: { [to]: 0.92 }, error: "fallback" });
  }
}
