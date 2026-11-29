import { ImageResponse } from "next/og";
import { CHAMPION_BY_ID, championPortrait } from "@/lib/champions";
import { decodeAnswers } from "@/lib/encoding";
import {
  archetypeLabel,
  championName,
  championTitle,
  dict,
  isLocale,
  regionLabel,
} from "@/lib/i18n";
import { describeGame, describeStory } from "@/lib/persona";
import { topMatches, userGameVector, userStoryVector } from "@/lib/scoring";

// nodejs (not edge): this route bundles the full champion dataset (~700 KB via
// CHAMPION_BY_ID / topMatches), which can exceed Vercel's edge-function size
// limit. ImageResponse from next/og works on the nodejs runtime too.
export const runtime = "nodejs";

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const langParam = searchParams.get("lang");
  const locale = isLocale(langParam) ? langParam : "ja";

  const championId = searchParams.get("champion");
  if (championId) {
    const c = CHAMPION_BY_ID[championId];
    if (!c) return new Response("not found", { status: 404 });
    const t = dict(locale);
    const typeCaption =
      locale === "ja"
        ? `私は ${championName(locale, c)} タイプ`
        : `I'm a ${championName(locale, c)} type`;
    return new ImageResponse(
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#ffffff",
          color: "#1a1a1a",
          padding: "60px",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            justifyContent: "center",
          }}
        >
          <div style={{ display: "flex", fontSize: 24, color: "#595959", marginBottom: 12 }}>
            {t.metadata.title}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 60,
              fontWeight: 700,
              color: "#1a1a1a",
              lineHeight: 1.1,
              marginBottom: 16,
            }}
          >
            {typeCaption}
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#595959", marginBottom: 24 }}>
            {championTitle(locale, c)} / {regionLabel(locale, c.region)}
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#595959" }}>
            {c.archetypes.map((a) => archetypeLabel(locale, a)).join(" · ")}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            width: 360,
            height: 360,
            overflow: "hidden",
            border: "1px solid #d4d4d4",
            alignSelf: "center",
          }}
        >
          {/* biome-ignore lint/performance/noImgElement: next/og ImageResponse only supports <img>. */}
          <img
            src={championPortrait(c.ddragonId)}
            alt={championName(locale, c)}
            width={360}
            height={360}
            style={{ objectFit: "cover" }}
          />
        </div>
      </div>,
      { width: 1200, height: 630 },
    );
  }

  const hash = searchParams.get("hash") ?? "";
  const decoded = decodeAnswers(hash);
  if (!decoded) {
    return new Response("invalid hash", { status: 400 });
  }
  const top = topMatches(decoded.type, decoded.answers, 1)[0];
  if (!top) return new Response("no match", { status: 404 });
  const t = dict(locale);
  const typeLabel =
    decoded.type === "story"
      ? locale === "ja"
        ? "ストーリー入り口"
        : "Story entry"
      : locale === "ja"
        ? "ゲーム性能入り口"
        : "Gameplay entry";
  const persona =
    decoded.type === "story"
      ? describeStory(userStoryVector(decoded.answers), locale)
      : describeGame(userGameVector(decoded.answers), locale);

  const youAreCaption = locale === "ja" ? "あなたは" : "You are";
  const matchCaption = locale === "ja" ? "最もマッチするのは" : "Closest champion";
  const personaTitle = locale === "ja" ? `「${persona.label}」型` : `"${persona.label}"`;

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#ffffff",
        color: "#1a1a1a",
        padding: "60px",
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          justifyContent: "center",
        }}
      >
        <div style={{ display: "flex", fontSize: 24, color: "#595959", marginBottom: 8 }}>
          {t.metadata.title} / {typeLabel}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#1a1a1a", marginBottom: 4 }}>
          {youAreCaption}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 64,
            fontWeight: 700,
            color: "#1a1a1a",
            lineHeight: 1.1,
            marginBottom: 4,
          }}
        >
          {personaTitle}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 28,
            color: "#595959",
            marginTop: 28,
            marginBottom: 4,
          }}
        >
          {matchCaption}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 56,
            fontWeight: 700,
            color: "#1a1a1a",
            lineHeight: 1.1,
          }}
        >
          {championName(locale, top.champion)}
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#595959", marginTop: 8 }}>
          {championTitle(locale, top.champion)} / {regionLabel(locale, top.champion.region)}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          width: 360,
          height: 360,
          overflow: "hidden",
          border: "1px solid #d4d4d4",
          alignSelf: "center",
        }}
      >
        {/* biome-ignore lint/performance/noImgElement: next/og ImageResponse only supports <img>. */}
        <img
          src={championPortrait(top.champion.ddragonId)}
          alt={championName(locale, top.champion)}
          width={360}
          height={360}
          style={{ objectFit: "cover" }}
        />
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
