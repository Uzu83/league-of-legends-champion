"use client";

import Link from "next/link";
import { useEffect } from "react";
import { clientLocale, dict } from "@/lib/i18n";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const t = dict(clientLocale()).errorPage;
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-2xl font-bold">{t.heading}</h1>
      <p className="max-w-md text-sm text-(--muted)">{t.body}</p>
      <div className="flex flex-wrap justify-center gap-2 text-xs">
        <button type="button" onClick={() => reset()} className="site-btn text-sm">
          {t.retry}
        </button>
        <Link href="/" className="site-text-link text-sm">
          {t.home}
        </Link>
      </div>
    </div>
  );
}
