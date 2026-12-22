import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CHAMPION_BY_ID, CHAMPIONS, championPortrait, DDRAGON_VERSION } from "@/lib/champions";
import { championBlurb, championName, championTitle, LOCALES, T } from "@/lib/i18n";
import { rankChampions, similarChampions } from "@/lib/scoring";
import { GAME_DIMS, REGIONS, ROLES, STORY_DIMS } from "@/lib/types";

const ROOT = path.resolve(__dirname, "..");

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) return sourceFiles(p);
    return /\.(ts|tsx|md|mjs)$/.test(name) ? [p] : [];
  });

describe("champion data (Issue #7: Locke)", () => {
  it("contains 173 champions with unique ids", () => {
    expect(CHAMPIONS).toHaveLength(173);
    expect(new Set(CHAMPIONS.map((c) => c.id)).size).toBe(CHAMPIONS.length);
  });

  it("includes Locke with the DDragon 16.24.1 names and titles", () => {
    const locke = CHAMPION_BY_ID.locke;
    expect(locke).toBeDefined();
    expect(locke?.ddragonId).toBe("Locke");
    expect(locke?.name).toBe("Locke");
    expect(locke?.nameJa).toBe("ロック");
    expect(locke?.title).toBe("the Ashen Exorcist");
    expect(locke?.titleJa).toBe("灰の祓魔師");
    expect(locke?.region).toBe("Demacia");
    expect(locke?.roles).toEqual(["Mid"]);
    expect(locke?.archetypes).toEqual(["Assassin", "Mage"]);
    expect(DDRAGON_VERSION).toBe("16.24.1");
    expect(championPortrait("Locke")).toBe(
      "https://ddragon.leagueoflegends.com/cdn/16.24.1/img/champion/Locke.png",
    );
  });

  it("has every field filled for Locke, like the other champions", () => {
    const locke = CHAMPION_BY_ID.locke!;
    expect(REGIONS).toContain(locke.region);
    expect(locke.roles.length).toBeGreaterThan(0);
    for (const r of locke.roles) expect(ROLES).toContain(r);
    expect(locke.archetypes.length).toBeGreaterThan(0);
    for (const d of STORY_DIMS) expect(typeof locke.storyVec[d]).toBe("number");
    for (const d of GAME_DIMS) {
      expect(locke.gameVec[d]).toBeGreaterThanOrEqual(0);
      expect(locke.gameVec[d]).toBeLessThanOrEqual(1);
    }
    expect(locke.blurb.length).toBeGreaterThan(0);
    expect(locke.blurbEn?.length ?? 0).toBeGreaterThan(0);
    for (const lc of LOCALES) {
      expect(championName(lc, locke).length).toBeGreaterThan(0);
      expect(championTitle(lc, locke).length).toBeGreaterThan(0);
      expect(championBlurb(lc, locke).length).toBeGreaterThan(0);
    }
    expect(championName("ko", locke)).toBe("로크");
    expect(championName("zh", locke)).toBe("洛克");
    expect(championName("ru", locke)).toBe("Локк");
  });

  it("can rank Locke in both diagnosis entries and find similar champions", () => {
    for (const type of ["story", "game"] as const) {
      const ranked = rankChampions(type, Array<3>(10).fill(3));
      expect(ranked).toHaveLength(CHAMPIONS.length);
      expect(ranked.some((m) => m.champion.id === "locke")).toBe(true);
    }
    const similar = similarChampions(CHAMPION_BY_ID.locke!, 6);
    expect(similar).toHaveLength(6);
    expect(similar.some((c) => c.id === "locke")).toBe(false);
  });
});

describe("champion count wording", () => {
  it("every locale's count strings state the actual champion count", () => {
    const n = String(CHAMPIONS.length);
    for (const lc of LOCALES) {
      const t = T[lc];
      for (const s of [t.home.lead, t.home.championsLink, t.champions.metaDescription]) {
        expect(s.match(/\d{3}/g) ?? [], `${lc}: ${s}`).toContain(n);
      }
      // ogDescription mentions the count only in some locales; when it does, it must be current.
      const og = t.metadata.ogDescription.match(/\d{3}/g);
      if (og) expect(og, `${lc}: ${t.metadata.ogDescription}`).toContain(n);
      // No stale count anywhere else in the locale's dictionary.
      const all = JSON.stringify(t).match(/\b1\d{2}\b/g) ?? [];
      expect(new Set(all), lc).toEqual(new Set([n]));
    }
  });

  it("no source or doc file still says 172", () => {
    const files = [
      ...["app", "lib", "scripts"].flatMap((d) => sourceFiles(path.join(ROOT, d))),
      path.join(ROOT, "README.md"),
      path.join(ROOT, "CLAUDE.md"),
    ];
    const stale = files.filter((f) => /\b172\b/.test(readFileSync(f, "utf8")));
    expect(stale.map((f) => path.relative(ROOT, f))).toEqual([]);
  });
});
