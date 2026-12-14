import React from "react";
import { Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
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

export type ShowcaseCardType =
  | "terminal"
  | "doc_card"
  | "checklist"
  | "comment_hook"
  | "stat_card"
  | "hub_diagram"
  | "phone_mockup"
  | "stopwatch_split";

export interface HubNode {
  label?: string;
  imageSrc?: string;
  checked?: boolean;
}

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
  nodes?: HubNode[];
  highlightIndex?: number;
  accentWord?: string;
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
  nodes = [],
  highlightIndex = 1,
  accentWord = "DETIK",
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
    if (type === "hub_diagram") {
      const displayNodes: HubNode[] =
        nodes.length > 0
          ? nodes.slice(0, 4)
          : [
              { label: "Node A", checked: true },
              { label: "Node B" },
              { label: "Node C" },
            ];
      const count = displayNodes.length;
      const svgW = width;
      const svgH = 220;
      const topX = svgW / 2;
      const topY = 0;
      const pulseT = (localFrame % 54) / 54;

      const nodePositions = displayNodes.map((_, i) => {
        const frac = count === 1 ? 0.5 : (i + 0.5) / count;
        const nx = 90 + frac * (svgW - 180);
        const ny = i % 2 === 1 ? svgH - 12 : svgH - 42;
        return { nx, ny };
      });

      return (
        <div
          style={{
            width,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            position: "relative",
          }}
        >
          {/* Folded-corner document hub node */}
          <div
            style={{
              position: "relative",
              width: 240,
              minHeight: 240,
              backgroundColor: "#FAF9F5",
              borderRadius: 18,
              padding: "28px 24px 24px 28px",
              boxShadow: "0px 18px 36px rgba(0, 0, 0, 0.14)",
              border: "2px solid rgba(17,17,17,0.08)",
              overflow: "hidden",
            }}
          >
            {/* Folded top-right corner */}
            <div
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                width: 40,
                height: 40,
                background: "linear-gradient(225deg, #D6D3CD 50%, #EBE8E1 50%)",
                borderBottomLeftRadius: 8,
              }}
            />
            {/* Red left bookmark accent */}
            <div
              style={{
                position: "absolute",
                top: 24,
                left: 0,
                width: 10,
                height: 58,
                backgroundColor: "#DC2626",
                borderTopRightRadius: 4,
                borderBottomRightRadius: 4,
              }}
            />
            <div
              style={{
                fontFamily: monoFont,
                fontSize: 32,
                fontWeight: 700,
                color: "#111111",
                letterSpacing: "1px",
              }}
            >
              {title}
            </div>
            {subtitle && (
              <div
                style={{
                  fontFamily: monoFont,
                  fontSize: 18,
                  color: "#6B7280",
                  marginTop: 2,
                }}
              >
                {subtitle}
              </div>
            )}
            {/* Subtle document skeleton lines */}
            <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ width: "86%", height: 8, borderRadius: 4, backgroundColor: "#E5E2DC" }} />
              <div style={{ width: "68%", height: 8, borderRadius: 4, backgroundColor: "#E5E2DC" }} />
              <div style={{ width: "78%", height: 8, borderRadius: 4, backgroundColor: "#E5E2DC" }} />
            </div>
          </div>

          {/* Animated dashed connector lines with glowing yellow dots */}
          <svg width={svgW} height={svgH} style={{ overflow: "visible", marginTop: -2 }}>
            {nodePositions.map(({ nx, ny }, i) => {
              const dotT = (pulseT + i * 0.22) % 1;
              const dotX = topX + (nx - topX) * dotT;
              const dotY = topY + (ny - topY) * dotT;
              return (
                <g key={i}>
                  <line
                    x1={topX}
                    y1={topY + 6}
                    x2={nx}
                    y2={ny}
                    stroke="#111111"
                    strokeWidth="4"
                    strokeDasharray="10 8"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={dotX}
                    cy={dotY}
                    r={9}
                    fill="#FACC15"
                    stroke="#111111"
                    strokeWidth="3"
                  />
                </g>
              );
            })}
          </svg>

          {/* Elevated squircle app-icon tiles */}
          <div
            style={{
              position: "relative",
              width: svgW,
              height: 185,
              marginTop: -24,
            }}
          >
            {displayNodes.map((node, i) => {
              const { nx } = nodePositions[i];
              const yOffset = i % 2 === 1 ? 26 : 0;
              const nodeSpring = spring({
                frame: Math.max(0, localFrame - (12 + i * 7)),
                fps,
                config: { damping: 12, stiffness: 220, mass: 0.7 },
              });
              const resolvedSrc = node.imageSrc
                ? node.imageSrc.startsWith("http")
                  ? node.imageSrc
                  : staticFile(node.imageSrc)
                : null;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: nx,
                    top: yOffset,
                    transform: `translateX(-50%) scale(${nodeSpring})`,
                    width: 152,
                    height: 152,
                    borderRadius: 34,
                    background: "linear-gradient(180deg, #FFFFFF 0%, #F3F2EC 100%)",
                    boxShadow: "0px 16px 32px rgba(0, 0, 0, 0.16), 0px 2px 6px rgba(0,0,0,0.08)",
                    border: "2px solid rgba(255,255,255,0.9)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 16,
                    gap: 8,
                  }}
                >
                  {node.checked && (
                    <div
                      style={{
                        position: "absolute",
                        top: -10,
                        right: -10,
                        width: 38,
                        height: 38,
                        borderRadius: "50%",
                        backgroundColor: "#22C55E",
                        border: "3px solid #FFFFFF",
                        boxShadow: "0px 4px 10px rgba(34,197,94,0.45)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#FFFFFF",
                        fontSize: 20,
                        fontWeight: 900,
                      }}
                    >
                      ✓
                    </div>
                  )}
                  {resolvedSrc ? (
                    <Img
                      src={resolvedSrc}
                      style={{
                        width: 86,
                        height: 86,
                        objectFit: "contain",
                        borderRadius: 16,
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        fontFamily: sansFont,
                        fontSize: 22,
                        fontWeight: 800,
                        color: "#111111",
                        textAlign: "center",
                      }}
                    >
                      {node.label}
                    </div>
                  )}
                  {resolvedSrc && node.label && (
                    <div
                      style={{
                        fontFamily: monoFont,
                        fontSize: 15,
                        fontWeight: 700,
                        color: "#374151",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {node.label}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (type === "phone_mockup") {
      const items =
        lines.length > 0
          ? lines
          : [
              "Riset & Ideasi",
              "Silicon Valley Hub",
              "Ekspansi Global",
              "Skala Triliunan $",
            ];
      return (
        <div
          style={{
            position: "relative",
            width,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {/* Sleek dark smartphone frame */}
          <div
            style={{
              width: 390,
              backgroundColor: "#141619",
              borderRadius: 48,
              border: "10px solid #23262B",
              boxShadow: "0px 26px 50px rgba(0, 0, 0, 0.28)",
              padding: "22px 20px 28px 20px",
              position: "relative",
              color: "#F3F4F6",
            }}
          >
            {/* Status bar */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontFamily: monoFont,
                fontSize: 15,
                color: "#9CA3AF",
                marginBottom: 16,
                padding: "0 8px",
              }}
            >
              <span>19:05</span>
              <div style={{ width: 64, height: 14, borderRadius: 99, backgroundColor: "#000000" }} />
              <span>5G ▮▮▮</span>
            </div>

            {/* App header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                paddingBottom: 12,
                borderBottom: "1px solid #272B33",
                marginBottom: 14,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    backgroundColor: "#84CC16",
                    display: "inline-block",
                  }}
                />
                <span style={{ fontFamily: monoFont, fontSize: 17, fontWeight: 700, color: "#FFFFFF" }}>
                  {headerText}
                </span>
              </div>
              <span
                style={{
                  fontFamily: monoFont,
                  fontSize: 13,
                  backgroundColor: "#272B33",
                  padding: "4px 10px",
                  borderRadius: 8,
                  color: "#D1D5DB",
                }}
              >
                {title}
              </span>
            </div>

            {/* App rows with Figma red selection highlight */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {items.map((item, idx) => {
                const isSelected = idx === highlightIndex;
                return (
                  <div
                    key={idx}
                    style={{
                      position: "relative",
                      backgroundColor: isSelected ? "rgba(220, 38, 38, 0.24)" : "#1E2128",
                      border: isSelected ? "2.5px solid #EF4444" : "1.5px solid #2A2E37",
                      borderRadius: isSelected ? 4 : 12,
                      padding: "14px 16px",
                      fontFamily: sansFont,
                      fontSize: 20,
                      fontWeight: 700,
                      color: "#FFFFFF",
                    }}
                  >
                    {isSelected && (
                      <>
                        <span style={{ position: "absolute", top: -5, left: -5, width: 8, height: 8, backgroundColor: "#FFFFFF", border: "2px solid #EF4444" }} />
                        <span style={{ position: "absolute", top: -5, right: -5, width: 8, height: 8, backgroundColor: "#FFFFFF", border: "2px solid #EF4444" }} />
                        <span style={{ position: "absolute", bottom: -5, left: -5, width: 8, height: 8, backgroundColor: "#FFFFFF", border: "2px solid #EF4444" }} />
                        <span style={{ position: "absolute", bottom: -5, right: -5, width: 8, height: 8, backgroundColor: "#FFFFFF", border: "2px solid #EF4444" }} />
                      </>
                    )}
                    <div>{item}</div>
                    <div
                      style={{
                        fontFamily: monoFont,
                        fontSize: 13,
                        color: isSelected ? "#FCA5A5" : "#9CA3AF",
                        marginTop: 4,
                      }}
                    >
                      {isSelected ? subtitle || "Dipilih sekarang" : "Tap untuk detail →"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Floating red pill callout on right */}
          {calloutRight && rightCalloutFrame >= 0 && (
            <div
              style={{
                position: "absolute",
                right: 12,
                top: "44%",
                backgroundColor: "#DC2626",
                color: "#FFFFFF",
                fontFamily: sansFont,
                fontSize: 26,
                fontWeight: 800,
                padding: "14px 24px",
                borderRadius: 16,
                boxShadow: "0px 14px 28px rgba(220, 38, 38, 0.35)",
                transform: `translateY(${calloutFloatY}px) scale(${rightCalloutSpring})`,
              }}
            >
              {calloutRight}
            </div>
          )}
        </div>
      );
    }

    if (type === "stopwatch_split") {
      const elapsedSec = Math.min(value, Math.floor(localFrame / 18));
      const sweepDeg = interpolate(localFrame, [0, 90], [0, 360], {
        extrapolateRight: "clamp",
      });
      const minutes = Math.floor(elapsedSec / 60);
      const seconds = elapsedSec % 60;
      const timerText = `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;

      return (
        <div
          style={{
            width,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 44,
          }}
        >
          <div
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 56,
            }}
          >
            {/* Minimalist animated stopwatch */}
            <div style={{ position: "relative", width: 250, height: 280 }}>
              {/* Red top crown button */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 66,
                  height: 20,
                  borderRadius: 10,
                  backgroundColor: "#DC2626",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 18,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 34,
                  height: 18,
                  backgroundColor: "#78716C",
                }}
              />
              {/* Circular white bezel */}
              <div
                style={{
                  position: "absolute",
                  top: 32,
                  left: 0,
                  width: 250,
                  height: 250,
                  borderRadius: "50%",
                  backgroundColor: "#F5F5F0",
                  boxShadow: "0px 18px 34px rgba(0,0,0,0.16)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {/* Coral-pink inner sweep dial */}
                <div
                  style={{
                    width: 204,
                    height: 204,
                    borderRadius: "50%",
                    background: `conic-gradient(rgba(239, 68, 68, 0.28) ${sweepDeg}deg, #FDE8E8 ${sweepDeg}deg)`,
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    paddingBottom: 32,
                  }}
                >
                  {/* Clock hand */}
                  <div
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      width: 8,
                      height: 76,
                      backgroundColor: "#111111",
                      borderRadius: 4,
                      transformOrigin: "bottom center",
                      transform: `translate(-50%, -100%) rotate(${sweepDeg}deg)`,
                    }}
                  />
                  <div
                    style={{
                      fontFamily: monoFont,
                      fontSize: 38,
                      fontWeight: 700,
                      color: "#111111",
                      zIndex: 2,
                    }}
                  >
                    {timerText}
                  </div>
                </div>
              </div>
            </div>

            {/* Right editorial bold text block */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 420 }}>
              <div
                style={{
                  fontFamily: monoFont,
                  fontSize: 36,
                  fontWeight: 700,
                  color: "#111111",
                  lineHeight: 1.15,
                }}
              >
                {title}
              </div>
              {subtitle && (
                <div
                  style={{
                    fontFamily: monoFont,
                    fontSize: 32,
                    fontWeight: 500,
                    color: "#6B7280",
                    marginTop: 8,
                  }}
                >
                  {subtitle}
                </div>
              )}
              <div
                style={{
                  fontFamily: monoFont,
                  fontSize: 74,
                  fontWeight: 700,
                  color: "#DC2626",
                  letterSpacing: "4px",
                  lineHeight: 1,
                }}
              >
                {accentWord}
              </div>
            </div>
          </div>

          {/* Floating warm yellow pill banner */}
          {calloutLeft && leftCalloutFrame >= 0 && (
            <div
              style={{
                backgroundColor: "#FACC15",
                color: "#111111",
                fontFamily: sansFont,
                fontSize: 28,
                fontWeight: 800,
                padding: "14px 36px",
                borderRadius: 16,
                boxShadow: "0px 12px 24px rgba(250, 204, 21, 0.35)",
                transform: `translateY(${calloutFloatY}px) scale(${leftCalloutSpring})`,
              }}
            >
              {calloutLeft}
            </div>
          )}
        </div>
      );
    }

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
