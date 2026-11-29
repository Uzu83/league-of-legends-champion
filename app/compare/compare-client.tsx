"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { championPortrait } from "@/lib/champions";
import { championName, dict, type Locale, regionLabel } from "@/lib/i18n";
import { describeGame, describeStory } from "@/lib/persona";
import {
  type LikertAnswer,
  type MatchResult,
  topMatches,
  userGameVector,
  userStoryVector,
} from "@/lib/scoring";
import { useQuiz } from "@/lib/store";

interface SideResult {
  top: MatchResult[];
  label: string;
  paragraphs: string[];
}

function makeSide(
  answers: (LikertAnswer | null)[],
  type: "story" | "game",
  locale: Locale,
): SideResult | null {
  if (answers.some((a) => a == null)) return null;
  const filled = answers as LikertAnswer[];
  const persona =
    type === "story"
      ? describeStory(userStoryVector(filled), locale)
      : describeGame(userGameVector(filled), locale);
  return {
    top: topMatches(type, filled, 3),
    label: persona.label,
    paragraphs: persona.paragraphs,
  };
}

export default function CompareClient({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const answers = useQuiz((s) => s.answers);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return <div className="py-16 text-center text-sm text-(--muted)">{t.compare.loading}</div>;
  }

  const story = makeSide(answers.story, "story", locale);
  const game = makeSide(answers.game, "game", locale);

  if (!story && !game) {
    return (
      <div className="space-y-6 py-12 text-center">
        <h1 className="text-2xl font-bold">{t.compare.heading}</h1>
        <p className="text-sm text-(--muted)">{t.compare.bothMissing}</p>
        <div className="flex justify-center gap-3">
          <Link href="/q/story" className="site-btn text-sm">
            {t.home.storyTitle}
          </Link>
          <Link href="/q/game" className="site-btn text-sm">
            {t.home.gameTitle}
          </Link>
        </div>
      </div>
    );
  }

  if (!story || !game) {
    const missingType = !story ? "story" : "game";
    const missingLabel = t.result.typeLabel[missingType];
    return (
      <div className="space-y-6 py-12 text-center">
        <h1 className="text-2xl font-bold">{t.compare.stillNeedHeading}</h1>
        <p className="text-sm text-(--muted)">{t.compare.stillNeedBody(missingLabel)}</p>
        <Link href={`/q/${missingType}`} className="site-btn text-sm">
          {t.compare.goCta(missingLabel)}
        </Link>
      </div>
    );
  }

  const storyIds = new Set(story.top.map((m) => m.champion.id));
  const gameIds = new Set(game.top.map((m) => m.champion.id));
  const overlap = [...storyIds].filter((id) => gameIds.has(id));
  const overlapChamp =
    overlap.length > 0
      ? (story.top.find((m) => m.champion.id === overlap[0])?.champion ?? null)
      : null;

  return (
    <div className="space-y-10">
      <header className="space-y-2 text-center">
        <p className="text-xs text-(--muted)">{t.compare.caption}</p>
        <h1 className="text-2xl font-bold md:text-3xl">{t.compare.heading}</h1>
      </header>

      {overlapChamp ? (
        <section className="border-t border-(--rule) pt-8 text-center">
          <p className="text-sm text-(--muted)">{t.compare.perfect}</p>
          <h2 className="mt-2 text-3xl font-bold">
            {t.compare.youAre(championName(locale, overlapChamp))}
          </h2>
          <p className="mt-2 text-xs text-(--muted)">{t.compare.overlapNote(overlap.join(", "))}</p>
          <div className="champ-art mx-auto mt-4 h-24 w-24">
            <Image
              src={championPortrait(overlapChamp.ddragonId)}
              alt={championName(locale, overlapChamp)}
              width={96}
              height={96}
              className="object-cover"
              unoptimized
            />
          </div>
        </section>
      ) : (
        <section className="border-t border-(--rule) pt-8 text-center text-sm text-(--muted)">
          {t.compare.noOverlap}
        </section>
      )}

      <section className="grid gap-6 md:grid-cols-2">
        <SideCard
          title={t.home.storyTitle}
          label={story.label}
          paragraphs={story.paragraphs}
          top={story.top}
          locale={locale}
        />
        <SideCard
          title={t.home.gameTitle}
          label={game.label}
          paragraphs={game.paragraphs}
          top={game.top}
          locale={locale}
        />
      </section>
    </div>
  );
}

function SideCard({
  title,
  label,
  paragraphs,
  top,
  locale,
}: {
  title: string;
  label: string;
  paragraphs: string[];
  top: MatchResult[];
  locale: Locale;
}) {
  const personaText = locale === "ja" ? `「${label}」型` : `"${label}"`;
  return (
    <div className="border-t border-(--rule) pt-5">
      <p className="text-xs text-(--muted)">{title}</p>
      <h3 className="mt-1 text-xl font-bold">{personaText}</h3>
      <div className="mt-2 space-y-1 text-xs leading-relaxed text-(--muted)">
        {paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <ul className="mt-4 space-y-2">
        {top.map((m, i) => (
          <li key={m.champion.id}>
            <Link href={`/champions/${m.champion.id}`} className="flex items-center gap-3 py-2">
              <span className="w-4 text-xs text-(--muted)">#{i + 1}</span>
              <div className="champ-art h-10 w-10">
                <Image
                  src={championPortrait(m.champion.ddragonId)}
                  alt={championName(locale, m.champion)}
                  fill
                  sizes="40px"
                  className="object-cover"
                  unoptimized
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{championName(locale, m.champion)}</p>
                <p className="truncate text-xs text-(--muted)">
                  {regionLabel(locale, m.champion.region)}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
