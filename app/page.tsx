import Link from "next/link";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://league-of-legends-champion.vercel.app";

export default async function Home() {
  const locale = await getLocale();
  const t = dict(locale).home;

  // Quiz JSON-LD: helps search engines understand what the page is for.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Quiz",
    name: dict(locale).metadata.title,
    description: dict(locale).metadata.description,
    url: SITE_URL,
    inLanguage: locale === "ja" ? "ja-JP" : "en-US",
    educationalLevel: "Beginner",
    about: { "@type": "VideoGame", name: "League of Legends" },
  };

  // FAQPage JSON-LD: surfaces the FAQ section as rich results.
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.faq.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <div className="space-y-10">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is server-rendered safe content.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="space-y-4">
        <h1 className="text-3xl font-bold leading-tight md:text-4xl">
          {t.heading1}
          <br />
          {t.heading2}
        </h1>
        <p className="max-w-xl text-sm text-(--muted) md:text-base">{t.lead}</p>
      </section>

      <section className="space-y-5 border-t border-(--rule) pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-bold md:text-2xl">{t.shikkari}</h2>
          <span className="text-xs text-(--muted)">
            {t.pickedBadge} / {t.shikkariMeta}
          </span>
        </div>
        <p className="text-sm leading-relaxed">{t.shikkariBody}</p>
        <p className="text-xs text-(--muted)">{t.shikkariPick}</p>
        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-lg font-bold">{t.storyTitle}</h3>
            <p className="text-sm text-(--muted)">{t.storyDesc}</p>
            <Link href="/q/story" className="site-btn text-sm">
              {t.startHere}
            </Link>
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold">{t.gameTitle}</h3>
            <p className="text-sm text-(--muted)">{t.gameDesc}</p>
            <Link href="/q/game" className="site-btn text-sm">
              {t.startHere}
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-3 border-t border-(--rule) pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold">{t.quick}</h3>
          <span className="text-xs text-(--muted)">{t.quickMeta}</span>
        </div>
        <p className="text-sm text-(--muted)">{t.quickBody}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          <Link href="/q/story" className="site-text-link">
            {t.onlyStory}
          </Link>
          <Link href="/q/game" className="site-text-link">
            {t.onlyGame}
          </Link>
        </div>
      </section>

      <section className="space-y-3 border-t border-(--rule) pt-8">
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: server-rendered JSON-LD.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
        <h2 className="text-lg font-bold md:text-xl">{t.faqHeading}</h2>
        <div>
          {t.faq.map(({ q, a }) => (
            <details key={q} className="site-faq">
              <summary>{q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-(--muted)">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <Link href="/compare" className="site-text-link">
          {t.compareLink}
        </Link>
        <Link href="/champions" className="site-text-link">
          {t.championsLink}
        </Link>
      </section>
    </div>
  );
}
