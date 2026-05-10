import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  return ["", "/login", "/signup"].map((path) => ({
    url: `${base.replace(/\/$/, "")}${path || "/"}`,
    lastModified: new Date(),
  }));
}
