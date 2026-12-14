import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily: monoFont } = loadMono("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

const { fontFamily: sansFont } = loadSans("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

export interface WordTiming {
  word: string;
  startMs: number;
  endMs: number;
}

export interface SceneThemeWindow {
  startMs: number;
  endMs: number;
  dark: boolean;
  captionPosition?: "top" | "middle" | "bottom";
}

export type EmphasisVariant =
  | "sage_pill"
  | "outlined_sticker"
  | "marker_highlight"
  | "selection_box"
  | "underline_brush";

const EMPHASIS_VARIANTS: EmphasisVariant[] = [
  "sage_pill",
  "outlined_sticker",
  "marker_highlight",
  "selection_box",
  "underline_brush",
];

export interface TypewriterCaptionsProps {
  captions: WordTiming[];
  wordsPerChunk?: number;
  accentColor?: string;
  darkBackground?: boolean;
  sceneThemes?: SceneThemeWindow[];
  topOffset?: number;
}

const STOPWORDS = new Set([
  "yang",
  "dan",
  "di",
  "ke",
  "dari",
  "untuk",
  "dengan",
  "atau",
  "pada",
  "dalam",
  "karena",
  "sebab",
  "adalah",
  "bahwa",
  "ini",
  "itu",
  "tuh",
  "nih",
  "juga",
  "saja",
  "aja",
]);

export const TypewriterCaptions: React.FC<TypewriterCaptionsProps> = ({
  captions,
  wordsPerChunk = 9,
  accentColor = "#4E6351",
  darkBackground = false,
  sceneThemes = [],
  topOffset = 225,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTimeMs = (frame / fps) * 1000;

  const activeSceneTheme = sceneThemes.find(
    (s) => currentTimeMs >= s.startMs && currentTimeMs < s.endMs
  );
  const isDark = activeSceneTheme ? activeSceneTheme.dark : darkBackground;
  const activePosition = activeSceneTheme?.captionPosition ?? "top";

  const chunks = useMemo(() => {
    const result: WordTiming[][] = [];
    let current: WordTiming[] = [];

    for (let i = 0; i < captions.length; i++) {
      const wordItem = captions[i];
      current.push(wordItem);

      const endsSentence = /[.?!]$/.test(wordItem.word.trim());
      const nextWord = captions[i + 1];
      const hasLongPauseAfter = nextWord ? nextWord.startMs - wordItem.endMs > 680 : false;

      if (endsSentence || hasLongPauseAfter || current.length >= wordsPerChunk) {
        result.push(current);
        current = [];
      }
    }
    if (current.length > 0) {
      result.push(current);
    }
    return result;
  }, [captions, wordsPerChunk]);

  const activeChunkIndex = chunks.findIndex((chunk, idx) => {
    const start = chunk[0]?.startMs ?? 0;
    const nextStart =
      chunks[idx + 1]?.[0]?.startMs ?? (chunk[chunk.length - 1]?.endMs ?? 0) + 600;
    return currentTimeMs >= start && currentTimeMs < nextStart;
  });

  if (activeChunkIndex === -1) {
    return null;
  }

  const activeChunk = chunks[activeChunkIndex];
  if (!activeChunk || activeChunk.length === 0) {
    return null;
  }

  const visibleWords = activeChunk.filter((w) => currentTimeMs >= w.startMs);
  const lastWord = activeChunk[activeChunk.length - 1];
  const isLastWordActive = lastWord && currentTimeMs >= lastWord.startMs;

  const lastWordStartFrame = lastWord ? Math.floor((lastWord.startMs / 1000) * fps) : frame;
  const popSpring = isLastWordActive
    ? spring({
        frame: Math.max(0, frame - lastWordStartFrame),
        fps,
        config: { damping: 14, stiffness: 240, mass: 0.6 },
      })
    : 0;

  const cursorBlink = Math.floor(frame / 15) % 2 === 0 ? 1 : 0.2;
  const textColor = isDark ? "#F5F5F0" : "#18181B";

  const leadWords = visibleWords.slice(0, -1);
  const emphasisWord = visibleWords[visibleWords.length - 1];
  const rawLast = emphasisWord?.word.trim() ?? "";
  const cleanEmphasis = rawLast.toLowerCase().replace(/[.,?!:;]+$/g, "");

  // Only show kinetic emphasis on important points (numbers, !/? endings, or strong sentence endings),
  // NOT on every routine phrase.
  const isImportantPoint =
    /[!?]$/.test(rawLast) ||
    /\d/.test(cleanEmphasis) ||
    (/\.$/.test(rawLast) && activeChunkIndex % 2 === 1);

  const isMeaningfulWord = cleanEmphasis.length >= 3 && !STOPWORDS.has(cleanEmphasis);
  const emphasizeAsKinetic =
    visibleWords.length >= 2 && isLastWordActive && isMeaningfulWord && isImportantPoint;

  const variant: EmphasisVariant =
    EMPHASIS_VARIANTS[activeChunkIndex % EMPHASIS_VARIANTS.length];

  const renderEmphasis = (wordText: string) => {
    const scaleVal = interpolate(popSpring, [0, 1], [0.85, 1]);

    switch (variant) {
      case "outlined_sticker":
        return (
          <div
            style={{
              fontFamily: sansFont,
              fontWeight: 800,
              fontSize: 50,
              lineHeight: 1.1,
              color: "#111111",
              backgroundColor: "#FFFFFF",
              border: "2.5px solid #111111",
              padding: "10px 24px",
              borderRadius: 14,
              transform: `rotate(1.6deg) scale(${scaleVal})`,
              boxShadow: "0px 5px 0px #111111",
            }}
          >
            {wordText}
          </div>
        );

      case "marker_highlight":
        return (
          <div
            style={{
              position: "relative",
              fontFamily: sansFont,
              fontWeight: 800,
              fontSize: 52,
              lineHeight: 1.1,
              color: "#111111",
              padding: "8px 20px",
              transform: `scale(${scaleVal})`,
            }}
          >
            <span
              style={{
                position: "absolute",
                inset: "4px 0px",
                backgroundColor: "#FDE047",
                borderRadius: 8,
                transform: "skewX(-7deg)",
                zIndex: -1,
              }}
            />
            {wordText}
          </div>
        );

      case "selection_box":
        return (
          <div
            style={{
              position: "relative",
              fontFamily: sansFont,
              fontWeight: 800,
              fontSize: 50,
              lineHeight: 1.1,
              color: "#FFFFFF",
              backgroundColor: "#B91C1C",
              border: "2.5px solid #EF4444",
              padding: "10px 24px",
              borderRadius: 4,
              transform: `scale(${scaleVal})`,
              boxShadow: "0px 6px 18px rgba(0, 0, 0, 0.16)",
            }}
          >
            <span style={{ position: "absolute", top: -5, left: -5, width: 8, height: 8, backgroundColor: "#FFFFFF", border: "2px solid #EF4444" }} />
            <span style={{ position: "absolute", top: -5, right: -5, width: 8, height: 8, backgroundColor: "#FFFFFF", border: "2px solid #EF4444" }} />
            <span style={{ position: "absolute", bottom: -5, left: -5, width: 8, height: 8, backgroundColor: "#FFFFFF", border: "2px solid #EF4444" }} />
            <span style={{ position: "absolute", bottom: -5, right: -5, width: 8, height: 8, backgroundColor: "#FFFFFF", border: "2px solid #EF4444" }} />
            {wordText}
          </div>
        );

      case "underline_brush":
        return (
          <div
            style={{
              position: "relative",
              fontFamily: sansFont,
              fontWeight: 800,
              fontSize: 52,
              lineHeight: 1.15,
              color: isDark ? "#FFFFFF" : "#111111",
              padding: "4px 6px",
              transform: `scale(${scaleVal})`,
            }}
          >
            {wordText}
            <div
              style={{
                height: 8,
                width: `${interpolate(popSpring, [0, 1], [10, 100])}%`,
                backgroundColor: "#38BDF8",
                borderRadius: 4,
                marginTop: 4,
              }}
            />
          </div>
        );

      case "sage_pill":
      default:
        return (
          <div
            style={{
              fontFamily: sansFont,
              fontWeight: 800,
              fontSize: 52,
              lineHeight: 1.1,
              color: "#FFFFFF",
              backgroundColor: accentColor,
              padding: "10px 24px",
              borderRadius: 14,
              transform: `rotate(-1.4deg) scale(${scaleVal})`,
              boxShadow: "0px 6px 18px rgba(0, 0, 0, 0.14)",
            }}
          >
            {wordText}
          </div>
        );
    }
  };

  const isMiddle = activePosition === "middle";
  const isBottom = activePosition === "bottom";

  return (
    <AbsoluteFill
      style={{
        justifyContent: isBottom ? "flex-end" : "flex-start",
        alignItems: isMiddle ? "center" : "flex-start",
        paddingTop: isBottom ? 0 : isMiddle ? 960 : topOffset,
        paddingBottom: isBottom ? 210 : 0,
        paddingLeft: 80,
        paddingRight: 80,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: isMiddle ? "center" : "flex-start",
          textAlign: isMiddle ? "center" : "left",
          gap: 14,
          maxWidth: 920,
        }}
      >
        <div
          style={{
            fontFamily: monoFont,
            fontWeight: 500,
            fontSize: 36,
            lineHeight: 1.35,
            color: textColor,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "10px",
          }}
        >
          {(emphasizeAsKinetic ? leadWords : visibleWords).map((w, i) => (
            <span key={`${w.startMs}-${i}`}>{w.word}</span>
          ))}
          {!emphasizeAsKinetic && (
            <span
              style={{
                display: "inline-block",
                width: 14,
                height: 36,
                backgroundColor: textColor,
                opacity: cursorBlink,
                marginLeft: 2,
              }}
            />
          )}
        </div>

        {emphasizeAsKinetic && emphasisWord && renderEmphasis(emphasisWord.word)}
      </div>
    </AbsoluteFill>
  );
};
