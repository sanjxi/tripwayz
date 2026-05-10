"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import type { Locale } from "@/lib/i18n/labels";
import { Button } from "@/components/ui/button";

const cookieName = "tripwayz_locale";

export function LocaleSwitcher() {
  const router = useRouter();
  const [locale, setLocale] = useState<Locale>("en");

  useEffect(() => {
    const m = document.cookie.match(new RegExp(`${cookieName}=([^;]+)`));
    if (m?.[1] === "es" || m?.[1] === "en") setLocale(m[1]);
  }, []);

  function set(loc: Locale) {
    document.cookie = `${cookieName}=${loc};path=/;max-age=31536000`;
    setLocale(loc);
    router.refresh();
  }

  return (
    <div className="flex gap-2">
      <Button type="button" variant={locale === "en" ? "primary" : "outline"} onClick={() => set("en")}>
        English
      </Button>
      <Button type="button" variant={locale === "es" ? "primary" : "outline"} onClick={() => set("es")}>
        Español
      </Button>
    </div>
  );
}
