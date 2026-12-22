import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const localeState = vi.hoisted(() => ({ locale: "ja" }));

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: localeState.locale }) }),
  headers: async () => ({ get: () => null }),
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
vi.mock("@vercel/analytics", () => ({ track: vi.fn() }));
vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <span data-src={src} data-alt={alt} />,
}));

import ChampionPage from "@/app/champions/[id]/page";
import { CHAMPION_BY_ID } from "@/lib/champions";
import { LOCALES, T } from "@/lib/i18n";
import { GAME_DIMS } from "@/lib/types";

const renderDetail = async (id: string, locale = "ja") => {
  localeState.locale = locale;
  const ui = await ChampionPage({ params: Promise.resolve({ id }) });
  return render(ui);
};

const sectionByHeading = (container: HTMLElement, heading: string) =>
  [...container.querySelectorAll("section")].find(
    (s) => s.querySelector("h2")?.textContent === heading,
  );

describe("champion detail: story traits (Issue #9)", () => {
  it("Locke has a non-empty storyVec", () => {
    const locke = CHAMPION_BY_ID.locke!;
    expect(Object.values(locke.storyVec).some((v) => v > 0)).toBe(true);
  });

  it.each(LOCALES)("shows the story traits section for Locke (%s)", async (locale) => {
    const { container } = await renderDetail("locke", locale);
    const section = sectionByHeading(container, T[locale].champions.detail.story);
    expect(section).toBeDefined();
    expect(section!.querySelectorAll("li").length).toBeGreaterThan(0);
  });

  it("lists Locke's top story traits in Japanese", async () => {
    const { container } = await renderDetail("locke", "ja");
    const section = sectionByHeading(container, T.ja.champions.detail.story)!;
    const text = section.textContent ?? "";
    expect(text).toContain("知識");
    expect(text).toContain("守護");
  });

  it.each(["sylas", "shaco"])("does not render an empty story heading for %s", async (id) => {
    expect(Object.values(CHAMPION_BY_ID[id]!.storyVec).every((v) => v === 0)).toBe(true);
    for (const locale of LOCALES) {
      const { container, unmount } = await renderDetail(id, locale);
      expect(sectionByHeading(container, T[locale].champions.detail.story)).toBeUndefined();
      expect(container.textContent).not.toContain(T[locale].champions.detail.story);
      unmount();
    }
  });

  it("shows the story section for hand-crafted champions", async () => {
    for (const c of [CHAMPION_BY_ID.garen!, CHAMPION_BY_ID.lux!]) {
      const { container, unmount } = await renderDetail(c.id);
      expect(sectionByHeading(container, T.ja.champions.detail.story)).toBeDefined();
      unmount();
    }
  });
});

describe("champion detail: gameplay axes heading (Issue #9)", () => {
  it("GAME_DIMS has 9 axes", () => {
    expect(GAME_DIMS).toHaveLength(9);
  });

  it.each(LOCALES)("heading count matches the number of bars (%s)", async (locale) => {
    const { container } = await renderDetail("locke", locale);
    const heading = T[locale].champions.detail.stats;
    const section = sectionByHeading(container, heading);
    expect(section).toBeDefined();
    const bars = section!.querySelectorAll("li").length;
    expect(bars).toBe(GAME_DIMS.length);
    expect(heading).toMatch(new RegExp(`\\b${bars}\\b`));
    expect(heading).not.toMatch(/\b8\b/);
  });

  it("no locale text still calls the gameplay profile 8 axes", () => {
    const eight = /(8\s?軸|8-axis|8 axes|8\s?축|8\s?轴|8 ejes|8-Achsen|8 eixos|8 ос)/;
    for (const locale of LOCALES) {
      expect(JSON.stringify(T[locale]), locale).not.toMatch(eight);
    }
  });
});
