import React, { useId } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type StageTheme =
  | "paper_dot"
  | "paper_grid"
  | "sage"
  | "dark"
  | "pastel_blue"
  | "pastel_peach"
  | "pastel_lavender"
  | "pastel_mint"
  | "pastel_sand";

export interface CameraConfig {
  zoomStart?: number;
  zoomEnd?: number;
  panXStart?: number;
  panXEnd?: number;
  panYStart?: number;
  panYEnd?: number;
  shake?: number;
}

export type BackgroundEffect = "none" | "growth_bars";

export interface ParallaxStageProps {
  theme?: StageTheme;
  bgEffect?: BackgroundEffect;
  backgroundColor?: string;
  camera?: CameraConfig;
  backgroundLayer?: React.ReactNode;
  midgroundLayer?: React.ReactNode;
  foregroundLayer?: React.ReactNode;
}

const THEME_DEFAULTS: Record<
  StageTheme,
  { bg: string; patternColor: string; opacity: number; pattern: "dot" | "grid" }
> = {
  paper_dot: { bg: "#F6F5F0", patternColor: "#9CA3AF", opacity: 0.35, pattern: "dot" },
  paper_grid: { bg: "#F7F5EE", patternColor: "#CBD5E1", opacity: 0.45, pattern: "grid" },
  sage: { bg: "#4E6351", patternColor: "#FFFFFF", opacity: 0.16, pattern: "dot" },
  dark: { bg: "#141414", patternColor: "#FFFFFF", opacity: 0.08, pattern: "grid" },
  pastel_blue: { bg: "#EEF4FA", patternColor: "#93B4D4", opacity: 0.42, pattern: "dot" },
  pastel_peach: { bg: "#FDF3EB", patternColor: "#D4A987", opacity: 0.4, pattern: "dot" },
  pastel_lavender: { bg: "#F3F0FA", patternColor: "#AEA1D1", opacity: 0.4, pattern: "dot" },
  pastel_mint: { bg: "#EDF7F2", patternColor: "#94C2AF", opacity: 0.45, pattern: "grid" },
  pastel_sand: { bg: "#F5EFE6", patternColor: "#C4B299", opacity: 0.45, pattern: "grid" },
};

export const ParallaxStage: React.FC<ParallaxStageProps> = ({
  theme = "paper_dot",
  bgEffect = "none",
  backgroundColor,
  camera = {},
  backgroundLayer,
  midgroundLayer,
  foregroundLayer,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const patternId = useId();

  const themeStyle = THEME_DEFAULTS[theme] ?? THEME_DEFAULTS.paper_dot;
  const resolvedBg = backgroundColor ?? themeStyle.bg;

  const {
    zoomStart = 1.0,
    zoomEnd = 1.06,
    panXStart = 0,
    panXEnd = -24,
    panYStart = 0,
    panYEnd = 0,
    shake = 0,
  } = camera;

  const easing = Easing.inOut(Easing.cubic);

  const baseZoom = interpolate(frame, [0, durationInFrames], [zoomStart, zoomEnd], {
    extrapolateRight: "clamp",
    easing,
  });
  const basePanX = interpolate(frame, [0, durationInFrames], [panXStart, panXEnd], {
    extrapolateRight: "clamp",
    easing,
  });
  const basePanY = interpolate(frame, [0, durationInFrames], [panYStart, panYEnd], {
    extrapolateRight: "clamp",
    easing,
  });

  const shakeDecay =
    shake > 0 ? interpolate(frame, [0, 24], [1, 0], { extrapolateRight: "clamp" }) : 0;
  const shakeX = shake > 0 ? Math.sin(frame * 1.9) * shake * shakeDecay : 0;
  const shakeY = shake > 0 ? Math.cos(frame * 2.3) * shake * shakeDecay : 0;

  const bgScale = 1 + (baseZoom - 1) * 0.35;
  const midScale = 1 + (baseZoom - 1) * 0.7;
  const fgScale = baseZoom;

  const exitProgress =
    durationInFrames > 24
      ? interpolate(frame, [durationInFrames - 12, durationInFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const midExitBlur = exitProgress * 3;
  const midExitScale = 1 - exitProgress * 0.04;

  return (
    <AbsoluteFill style={{ backgroundColor: resolvedBg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${basePanX * 0.35 + shakeX * 0.3}px, ${
            basePanY * 0.35 + shakeY * 0.3
          }px) scale(${bgScale})`,
          transformOrigin: "center center",
        }}
      >
        <svg width="100%" height="100%" opacity={themeStyle.opacity}>
          <defs>
            {themeStyle.pattern === "grid" ? (
              <pattern id={patternId} width="72" height="72" patternUnits="userSpaceOnUse">
                <path
                  d="M 72 0 L 0 0 0 72"
                  fill="none"
                  stroke={themeStyle.patternColor}
                  strokeWidth="1.5"
                />
              </pattern>
            ) : (
              <pattern id={patternId} width="44" height="44" patternUnits="userSpaceOnUse">
                <circle cx="22" cy="22" r="2.2" fill={themeStyle.patternColor} />
              </pattern>
            )}
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
        {bgEffect === "growth_bars" && (
          <svg
            width="1080"
            height="1920"
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {[
              { x: 60, h: 240, delay: 0, color: "#CBD5E1" },
              { x: 205, h: 360, delay: 4, color: "#94A3B8" },
              { x: 350, h: 520, delay: 8, color: "#64748B" },
              { x: 495, h: 720, delay: 12, color: "#4E6351" },
              { x: 640, h: 980, delay: 16, color: "#10B981" },
              { x: 785, h: 1280, delay: 20, color: "#059669" },
              { x: 930, h: 1520, delay: 24, color: "#047857" },
            ].map((bar, idx) => {
              const grow = interpolate(frame, [bar.delay, bar.delay + 34], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              });
              const curH = bar.h * grow;
              return (
                <rect
                  key={idx}
                  x={bar.x}
                  y={1920 - curH}
                  width={108}
                  height={curH}
                  rx={16}
                  fill={bar.color}
                  opacity={0.26}
                />
              );
            })}
            <path
              d="M 110 1560 L 390 1320 L 680 940 L 960 360"
              fill="none"
              stroke="#10B981"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray="1600"
              strokeDashoffset={interpolate(frame, [8, 48], [1600, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
              opacity={0.45}
            />
          </svg>
        )}
        {backgroundLayer}
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          transform: `translate(${basePanX * 0.7 + shakeX * 0.7}px, ${
            basePanY * 0.7 + shakeY * 0.7
          }px) scale(${midScale * midExitScale})`,
          transformOrigin: "center center",
          filter: midExitBlur > 0.1 ? `blur(${midExitBlur.toFixed(1)}px)` : undefined,
        }}
      >
        {midgroundLayer}
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          transform: `translate(${basePanX + shakeX}px, ${basePanY + shakeY}px) scale(${fgScale})`,
          transformOrigin: "center center",
        }}
      >
        {foregroundLayer}
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            theme === "dark" || theme === "sage"
              ? "radial-gradient(circle at center, transparent 60%, rgba(0, 0, 0, 0.35) 100%)"
              : "radial-gradient(circle at center, transparent 62%, rgba(0, 0, 0, 0.07) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
