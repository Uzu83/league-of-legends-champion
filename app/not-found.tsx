import Link from "next/link";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export default async function NotFound() {
  const t = dict(await getLocale()).notFound;
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-2xl font-bold">{t.heading}</h1>
      <p className="max-w-md text-sm text-(--muted)">{t.body}</p>
      <div className="flex flex-wrap justify-center gap-2 text-xs">
        <Link href="/" className="site-text-link text-sm">
          {t.home}
        </Link>
        <Link href="/champions" className="site-text-link text-sm">
          {t.champions}
        </Link>
        <Link href="/q/story" className="site-text-link text-sm">
          {t.quiz}
        </Link>
      </div>
    </div>
  );
}
