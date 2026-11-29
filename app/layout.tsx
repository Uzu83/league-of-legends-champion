import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { BCP47, dict, hreflangAlternates, OG_LOCALE } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import LocaleSwitcher from "./locale-switcher";
import "./globals.css";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://league-of-legends-champion.vercel.app";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = dict(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.metadata.title, template: `%s | ${t.metadata.title}` },
    description: t.metadata.description,
    keywords: [
      "LOL",
      "League of Legends",
      "diagnosis",
      "personality test",
      "champion quiz",
      "which LoL champion are you",
      "MBTI",
      "診断",
      "キャラタイプ",
      "性格診断",
      "チャンピオン",
    ],
    alternates: {
      canonical: "/",
      languages: hreflangAlternates("/"),
    },
    openGraph: {
      title: t.metadata.title,
      description: t.metadata.ogDescription,
      type: "website",
      locale: OG_LOCALE[locale],
      siteName: t.metadata.title,
    },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true },
    verification: { google: "hHdNAnGirkxFJ9QvjPGe6o1exoJVEAYuDEUaQPRxvS8" },
  };
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const t = dict(locale);
  // WebSite + SearchAction JSON-LD enables a sitelinks search box for /champions.
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: t.metadata.title,
    url: SITE_URL,
    inLanguage: BCP47[locale],
    description: t.metadata.description,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/champions?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
  return (
    <html lang={BCP47[locale]}>
      <body>
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: server-rendered JSON-LD.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <a
          href="#main"
          className="sr-only z-50 site-btn text-sm focus:not-sr-only focus:absolute focus:left-3 focus:top-3"
        >
          {t.a11y.skipToContent}
        </a>
        <header className="site-header">
          <div className="site-header-inner mx-auto max-w-3xl px-4 py-3">
            <Link href="/" className="site-brand min-w-0 text-sm md:text-base">
              {t.siteName}
              <span className="ml-2 font-normal text-(--muted)">{t.unofficial}</span>
            </Link>
            <div className="site-header-tools">
              <LocaleSwitcher current={locale} />
              <span className="hidden text-xs text-(--muted) md:inline">{t.version}</span>
            </div>
          </div>
        </header>
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto max-w-3xl px-4 pb-24 pt-8 focus:outline-none"
        >
          {children}
        </main>
        <footer className="border-t border-(--rule) py-6 text-xs text-(--muted)">
          <div className="mx-auto max-w-3xl space-y-2 px-4 text-center leading-relaxed">
            <p>
              <strong className="text-(--ink)">{t.siteName}</strong>
              {t.legal.disclaimerSuffix}
            </p>
            <p>{t.legal.trademark}</p>
            <p className="text-[10px]">
              {t.legal.ddragonPrefix}
              <a
                href="https://developer.riotgames.com/docs/lol#data-dragon"
                target="_blank"
                rel="noreferrer noopener"
                className="site-inline-link"
              >
                Data Dragon
              </a>
              {t.legal.ddragonMid}
              <a
                href={
                  locale === "ja"
                    ? "https://www.riotgames.com/ja/legal"
                    : "https://www.riotgames.com/en/legal"
                }
                target="_blank"
                rel="noreferrer noopener"
                className="site-inline-link"
              >
                Legal Jibber Jabber
              </a>
              {t.legal.ddragonSuffix}
            </p>
          </div>
        </footer>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
