import React from "react";
import { Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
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

export type ShowcaseCardType = "terminal" | "doc_card" | "checklist" | "comment_hook" | "stat_card";

export interface ShowcaseCardProps {
  type: ShowcaseCardType;
  x?: number;
  y?: number;
  width?: number;
  delayFrames?: number;
  stepBadge?: string;
  headerText?: string;
  title?: string;
  subtitle?: string;
  lines?: string[];
  calloutLeft?: string;
  calloutRight?: string;
  value?: number;
  suffix?: string;
  accentColor?: string;
  playSfx?: boolean;
}

export const ShowcaseCard: React.FC<ShowcaseCardProps> = ({
  type,
  x = 540,
  y = 780,
  width = 820,
  delayFrames = 4,
  stepBadge,
  headerText = "terminal",
  title = "Title",
  subtitle = "",
  lines = [],
  calloutLeft,
  calloutRight,
  value = 100,
  suffix = "+",
  accentColor = "#4E6351",
  playSfx = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - delayFrames;

  if (localFrame < 0) {
    return null;
  }

  const enterSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.75 },
  });

  const rightCalloutDelay = 10;
  const rightCalloutFrame = localFrame - rightCalloutDelay;
  const rightCalloutSpring =
    rightCalloutFrame >= 0
      ? spring({
          frame: rightCalloutFrame,
          fps,
          config: { damping: 10, stiffness: 240, mass: 0.6 },
        })
      : 0;

  const leftCalloutDelay = 16;
  const leftCalloutFrame = localFrame - leftCalloutDelay;
  const leftCalloutSpring =
    leftCalloutFrame >= 0
      ? spring({
          frame: leftCalloutFrame,
          fps,
          config: { damping: 10, stiffness: 240, mass: 0.6 },
        })
      : 0;

  const calloutFloatY = Math.sin(localFrame * 0.09) * 3;

  const translateY = interpolate(enterSpring, [0, 1], [60, 0]);
  const scale = interpolate(enterSpring, [0, 1], [0.92, 1]);
  const opacity = interpolate(localFrame, [0, 6], [0, 1], { extrapolateRight: "clamp" });

  const renderStepBadge = () => {
    if (!stepBadge) return null;
    return (
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          backgroundColor: "#FFFFFF",
          border: "2.5px solid #111111",
          borderRadius: 999,
          padding: "8px 20px",
          marginBottom: 18,
          boxShadow: "0px 3px 0px #111111",
          fontFamily: monoFont,
          fontSize: 24,
          fontWeight: 700,
          color: "#111111",
        }}
      >
        <span
          style={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            backgroundColor: accentColor,
            color: "#FFFFFF",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            fontWeight: 800,
          }}
        >
          ●
        </span>
        {stepBadge}
      </div>
    );
  };

  const renderBody = () => {
    if (type === "terminal") {
      const fullCommand = title.startsWith(">") ? title : `> ${title}`;
      const charsVisible = Math.min(fullCommand.length, Math.floor(localFrame * 1.1));
      const typedCommand = fullCommand.slice(0, charsVisible);
      const progressPct = interpolate(localFrame, [15, 65], [0.1, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

      return (
        <div
          style={{
            width,
            backgroundColor: "#141414",
            borderRadius: 22,
            border: "2.5px solid #2A2A2A",
            boxShadow: "0px 20px 44px rgba(0, 0, 0, 0.22)",
            overflow: "hidden",
            fontFamily: monoFont,
            color: "#F5F5F0",
          }}
        >
          <div
            style={{
              height: 48,
              backgroundColor: "#1F1F1F",
              padding: "0 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid #2C2C2C",
            }}
          >
            <div style={{ display: "flex", gap: 8 }}>
              <span style={{ width: 13, height: 13, borderRadius: "50%", backgroundColor: "#FF5F56" }} />
              <span style={{ width: 13, height: 13, borderRadius: "50%", backgroundColor: "#FFBD2E" }} />
              <span style={{ width: 13, height: 13, borderRadius: "50%", backgroundColor: "#27C93F" }} />
            </div>
            <span style={{ fontSize: 19, color: "#9CA3AF" }}>{headerText}</span>
            <span style={{ fontSize: 19, color: "#E76F51" }}>✳</span>
          </div>

          <div style={{ padding: "28px 30px", minHeight: 220 }}>
            <div style={{ fontSize: 30, fontWeight: 700, color: "#FFFFFF", marginBottom: 20 }}>
              {typedCommand}
              <span style={{ opacity: Math.floor(frame / 12) % 2 === 0 ? 1 : 0 }}>▊</span>
            </div>

            {lines.map((line, i) => (
              <div
                key={i}
                style={{
                  fontSize: 23,
                  color: "#A3E635",
                  marginBottom: 10,
                  opacity: interpolate(localFrame, [12 + i * 10, 20 + i * 10], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                }}
              >
                {line}
              </div>
            ))}

            <div
              style={{
                marginTop: 22,
                height: 12,
                borderRadius: 6,
                backgroundColor: "#262626",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${progressPct * 100}%`,
                  height: "100%",
                  backgroundColor: accentColor,
                }}
              />
            </div>
          </div>
        </div>
      );
    }

    if (type === "comment_hook") {
      return (
        <div style={{ position: "relative", width }}>
          <div
            style={{
              backgroundColor: "#1A1D21",
              borderRadius: 20,
              padding: "20px 26px",
              color: "#FFFFFF",
              fontFamily: sansFont,
              boxShadow: "0px 18px 38px rgba(0,0,0,0.2)",
            }}
          >
            <div style={{ fontSize: 18, color: "#9CA3AF", marginBottom: 10 }}>{headerText}</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    backgroundColor: "#4B5563",
                  }}
                />
                <div style={{ fontSize: 30, fontWeight: 700 }}>{title}</div>
              </div>
              <span style={{ fontSize: 28, color: "#EF4444" }}>♥</span>
            </div>
          </div>

          {calloutRight && rightCalloutFrame >= 0 && (
            <div
              style={{
                position: "absolute",
                right: 16,
                bottom: -28,
                backgroundColor: "#FFFFFF",
                border: "2.5px solid #111111",
                borderRadius: 12,
                padding: "8px 20px",
                fontFamily: monoFont,
                fontSize: 32,
                fontWeight: 700,
                color: accentColor,
                transform: `translateY(${calloutFloatY}px) rotate(-4deg) scale(${rightCalloutSpring})`,
                boxShadow: "0px 4px 0px #111111",
              }}
            >
              {calloutRight}
            </div>
          )}
        </div>
      );
    }

    if (type === "checklist") {
      return (
        <div
          style={{
            width,
            backgroundColor: "#FFFFFF",
            border: "2.5px solid #111111",
            borderRadius: 22,
            padding: "28px 32px",
            boxShadow: "0px 6px 0px #111111",
            fontFamily: monoFont,
            color: "#111111",
          }}
        >
          <div
            style={{
              fontFamily: sansFont,
              fontSize: 34,
              fontWeight: 800,
              marginBottom: 18,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>{title}</span>
            {subtitle && (
              <span
                style={{
                  fontSize: 20,
                  backgroundColor: accentColor,
                  color: "#FFFFFF",
                  padding: "4px 14px",
                  borderRadius: 999,
                }}
              >
                {subtitle}
              </span>
            )}
          </div>
          {lines.map((item, idx) => {
            const isCrossed = item.startsWith("[X]");
            const cleanText = item.replace(/^\[(X|✓)\]\s*/, "");
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  fontSize: 26,
                  padding: "10px 0",
                  borderTop: idx > 0 ? "1.5px dashed #E5E7EB" : "none",
                  opacity: isCrossed ? 0.5 : 1,
                  textDecoration: isCrossed ? "line-through" : "none",
                }}
              >
                <span style={{ fontWeight: 800, color: isCrossed ? "#EF4444" : accentColor }}>
                  {isCrossed ? "[✕]" : "[✓]"}
                </span>
                <span>{cleanText}</span>
              </div>
            );
          })}
        </div>
      );
    }

    if (type === "stat_card") {
      const countProgress = interpolate(localFrame, [4, 36], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const displayValue = Math.round(value * countProgress);
      return (
        <div
          style={{
            width: Math.min(width, 620),
            backgroundColor: "#FFFFFF",
            border: "2.5px solid #111111",
            borderRadius: 24,
            padding: "30px 36px",
            boxShadow: "0px 6px 0px #111111",
            textAlign: "center",
            fontFamily: sansFont,
            color: "#111111",
          }}
        >
          <div style={{ fontSize: 82, fontWeight: 800, color: accentColor, lineHeight: 1.05 }}>
            {displayValue.toLocaleString("id-ID")}
            {suffix}
          </div>
          <div style={{ fontFamily: monoFont, fontSize: 26, fontWeight: 700, marginTop: 10 }}>
            {title}
          </div>
        </div>
      );
    }

    // Default: doc_card
    return (
      <div style={{ position: "relative", width }}>
        <div
          style={{
            backgroundColor: "#FFFFFF",
            border: "2.5px solid #111111",
            borderRadius: 24,
            padding: "28px 32px",
            boxShadow: "0px 6px 0px #111111",
            fontFamily: sansFont,
            color: "#111111",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 20,
              color: "#6B7280",
              borderBottom: "1.5px solid #E5E7EB",
              paddingBottom: 12,
              marginBottom: 18,
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span>{headerText}</span>
            <span>● ● ●</span>
          </div>
          <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.2, marginBottom: 10 }}>
            {title}
          </div>
          {subtitle && (
            <div style={{ fontFamily: monoFont, fontSize: 24, color: "#374151", lineHeight: 1.45 }}>
              {subtitle}
            </div>
          )}
          {lines.length > 0 && (
            <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
              {lines.map((l, idx) => (
                <div key={idx} style={{ fontFamily: monoFont, fontSize: 22, color: "#1F2937" }}>
                  • {l}
                </div>
              ))}
            </div>
          )}
        </div>

        {calloutLeft && leftCalloutFrame >= 0 && (
          <div
            style={{
              position: "absolute",
              left: -18,
              bottom: -24,
              backgroundColor: "#FFFFFF",
              border: "2.5px solid #111111",
              borderRadius: 14,
              padding: "8px 18px",
              fontFamily: sansFont,
              fontSize: 24,
              fontWeight: 800,
              color: "#111111",
              transform: `translateY(${calloutFloatY}px) rotate(-3deg) scale(${leftCalloutSpring})`,
              boxShadow: "0px 4px 0px #111111",
            }}
          >
            {calloutLeft}
          </div>
        )}

        {calloutRight && rightCalloutFrame >= 0 && (
          <div
            style={{
              position: "absolute",
              right: -14,
              top: -22,
              backgroundColor: accentColor,
              border: "2.5px solid #111111",
              borderRadius: 14,
              padding: "8px 18px",
              fontFamily: sansFont,
              fontSize: 24,
              fontWeight: 800,
              color: "#FFFFFF",
              transform: `translateY(${calloutFloatY}px) rotate(3deg) scale(${rightCalloutSpring})`,
              boxShadow: "0px 4px 0px #111111",
            }}
          >
            {calloutRight}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {playSfx && (calloutRight || calloutLeft) && (
        <Sequence from={delayFrames + rightCalloutDelay} durationInFrames={30}>
          <Audio src={staticFile("sfx/pop.mp3")} volume={0.55} />
        </Sequence>
      )}
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          opacity,
          transform: `translate(-50%, -50%) translateY(${translateY}px) scale(${scale})`,
          pointerEvents: "none",
        }}
      >
        {renderStepBadge()}
        {renderBody()}
      </div>
    </>
  );
};
