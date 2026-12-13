import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { WordTiming } from "./TypewriterCaptions";

export type CharacterPose =
  | "idle"
  | "walking"
  | "pointing"
  | "shocked"
  | "talking"
  | "happy"
  | "sad"
  | "thinking";

export type MascotVariant = "pixel_cat" | "chibi_head" | "chibi_full";

export interface CharacterRigProps {
  variant?: MascotVariant;
  pose?: CharacterPose;
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  primaryColor?: string;
  skinColor?: string;
  capColor?: string;
  leaderTarget?: { x: number; y: number };
  captions?: WordTiming[];
  sceneStartMs?: number;
  audioLevels?: number[];
  sceneStartFrame?: number;
}

const PIXEL_CAT_GRID = 28;

// 28x28 pixel art cat with sunglasses (0 = transparent, 1 = outline #111111, 2 = grey fur #94A3B8,
// 3 = dark grey fur #64748B, 4 = cream fur #FEFCE8, 5 = pink ear/nose #FB7185, 6 = glasses glint #FFFFFF,
// 7 = cyan accent #22D3EE)
const CAT_BASE_ROWS: string[] = [
  "............................",
  "............................",
  ".....11............11.......",
  "....1221..........1551......",
  "....12511........15551......",
  "....122221111111122251......",
  "....122222222222222331......",
  "....122222224422223331......",
  "....122222224422223331......",
  "...1111111111111111111111...",
  "...1661111111111661111111...",
  "...1166111111111166111111...",
  "...1116611111..1116611111...",
  "....111111144441111111331...",
  "....122224445544422333771...",
  "....122244444444442337771...",
  "....144444444444444377771...",
  "...14444444444444444777771..",
  "...14444444444444444777771..",
  "..144444444444444444477771..",
  "..1444444444444444444777771.",
  "..1444444444444444444777771.",
  ".14444444444444444444477771.",
  ".14444444444444444444477771.",
  ".11111111111111111111111111.",
  "............................",
  "............................",
  "............................",
];

const CAT_PALETTE: Record<string, string> = {
  "1": "#111111",
  "2": "#9CA3AF",
  "3": "#64748B",
  "4": "#FEFCE8",
  "5": "#FB7185",
  "6": "#FFFFFF",
  "7": "#38BDF8",
};

export const CharacterRig: React.FC<CharacterRigProps> = ({
  variant = "pixel_cat",
  pose = "talking",
  x = 780,
  y = 1480,
  scale = 1,
  flipX = false,
  primaryColor = "#22252A",
  skinColor = "#FCD5B5",
  capColor = "#2A2C30",
  leaderTarget,
  captions = [],
  sceneStartMs = 0,
  audioLevels = [],
  sceneStartFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const globalFrame = Math.max(0, sceneStartFrame + frame);
  const hasRealAudioLevels = audioLevels.length > 0;
  const currentLevel = hasRealAudioLevels
    ? audioLevels[Math.min(globalFrame, audioLevels.length - 1)] ?? 0
    : 0;

  const globalTimeMs = sceneStartMs + (frame / fps) * 1000;
  const activeWord = captions.find(
    (w) => globalTimeMs >= w.startMs - 20 && globalTimeMs <= w.endMs + 40
  );
  const isSpeaking = hasRealAudioLevels
    ? currentLevel >= 0.08
    : Boolean(activeWord) || (captions.length === 0 && pose === "talking");

  const popSpring = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 180, mass: 0.8 },
  });

  const floatY =
    pose === "happy"
      ? Math.abs(Math.sin(frame * 0.22)) * -10
      : pose === "sad"
      ? Math.sin(frame * 0.06) * 2 + 5
      : isSpeaking
      ? Math.sin(frame * 0.38) * 3
      : Math.sin(frame * 0.1) * 4;

  const eyeScaleY = pose === "shocked" ? 1.3 : pose === "sad" ? 0.65 : frame % 95 < 4 ? 0.1 : 1;
  const mouthOpen = isSpeaking
    ? 4 + Math.abs(Math.sin(frame * 0.55)) * 7
    : pose === "shocked"
    ? 10
    : 0;

  const headTilt = isSpeaking
    ? Math.sin(frame * 0.24) * 3
    : pose === "thinking"
    ? 8
    : pose === "shocked"
    ? -6
    : Math.sin(frame * 0.06) * 1.5;

  const renderLeaderLine = () => {
    if (!leaderTarget) return null;
    const dx = leaderTarget.x - x;
    const dy = leaderTarget.y - y;
    const midX = dx * 0.45;
    const midY = dy * 0.15;
    return (
      <svg
        width="1080"
        height="1920"
        style={{
          position: "absolute",
          left: -x,
          top: -y,
          overflow: "visible",
          pointerEvents: "none",
        }}
      >
        <path
          d={`M ${x} ${y - 105 * scale} Q ${x + midX} ${y + midY}, ${leaderTarget.x} ${leaderTarget.y}`}
          fill="none"
          stroke="#111111"
          strokeWidth="4"
          strokeDasharray="6 12"
          strokeLinecap="round"
        />
        <circle
          cx={x}
          cy={y - 105 * scale}
          r="7"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="3.5"
        />
      </svg>
    );
  };

  if (variant === "pixel_cat") {
    // True frame-accurate lip-sync using real 60fps audio amplitude envelope when available
    let mouthState: "closed" | "half" | "wide" = "closed";
    if (hasRealAudioLevels) {
      if (currentLevel >= 0.30) {
        mouthState = "wide";
      } else if (currentLevel >= 0.08) {
        mouthState = "half";
      } else {
        mouthState = "closed";
      }
    } else {
      const mouthWave = isSpeaking ? Math.sin(frame * 0.7) : -1;
      mouthState =
        !isSpeaking && pose !== "shocked"
          ? "closed"
          : pose === "shocked" || mouthWave > 0.25
          ? "wide"
          : "half";
    }

    const px = 9; // 28 * 9 = 252px crisp pixel art

    return (
      <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}>
        {renderLeaderLine()}
        <div
          style={{
            transform: `translate(-50%, -50%) scale(${flipX ? -scale : scale}, ${scale})`,
          }}
        >
          <svg
            width={PIXEL_CAT_GRID * px}
            height={PIXEL_CAT_GRID * px}
            viewBox={`0 0 ${PIXEL_CAT_GRID * px} ${PIXEL_CAT_GRID * px}`}
            shapeRendering="crispEdges"
            overflow="visible"
          >
            <ellipse
              cx={(PIXEL_CAT_GRID * px) / 2}
              cy={PIXEL_CAT_GRID * px - 14}
              rx="88"
              ry="12"
              fill="rgba(0, 0, 0, 0.14)"
            />
            <g transform={`translate(0, ${floatY}) rotate(${headTilt} 126 140)`}>
              {CAT_BASE_ROWS.map((row, ry) =>
                row.split("").map((cell, cx) => {
                  const color = CAT_PALETTE[cell];
                  if (!color) return null;
                  return (
                    <rect
                      key={`${ry}-${cx}`}
                      x={cx * px}
                      y={ry * px}
                      width={px}
                      height={px}
                      fill={color}
                    />
                  );
                })
              )}

              {/* Pixel Mouth Overlay (Rows 15-18, Cols 10-15) */}
              {mouthState === "closed" && (
                <>
                  <rect x={10 * px} y={16 * px} width={px} height={px} fill="#111111" />
                  <rect x={11 * px} y={16 * px} width={px} height={px} fill="#111111" />
                  <rect x={12 * px} y={15 * px} width={px} height={px} fill="#111111" />
                  <rect x={13 * px} y={16 * px} width={px} height={px} fill="#111111" />
                  <rect x={14 * px} y={16 * px} width={px} height={px} fill="#111111" />
                </>
              )}

              {mouthState === "half" && (
                <>
                  <rect x={11 * px} y={15 * px} width={3 * px} height={px} fill="#111111" />
                  <rect x={11 * px} y={16 * px} width={3 * px} height={px} fill="#FB7185" />
                  <rect x={11 * px} y={17 * px} width={3 * px} height={px} fill="#111111" />
                </>
              )}

              {mouthState === "wide" && (
                <>
                  <rect x={10 * px} y={15 * px} width={5 * px} height={px} fill="#111111" />
                  <rect x={10 * px} y={16 * px} width={px} height={2 * px} fill="#111111" />
                  <rect x={14 * px} y={16 * px} width={px} height={2 * px} fill="#111111" />
                  <rect x={11 * px} y={16 * px} width={3 * px} height={px} fill="#7F1D1D" />
                  <rect x={11 * px} y={17 * px} width={3 * px} height={px} fill="#FB7185" />
                  <rect x={10 * px} y={18 * px} width={5 * px} height={px} fill="#111111" />
                </>
              )}
            </g>
          </svg>
        </div>
      </div>
    );
  }

  if (variant === "chibi_head") {
    return (
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          pointerEvents: "none",
        }}
      >
        {renderLeaderLine()}
        <div
          style={{
            transform: `translate(-50%, -50%) scale(${flipX ? -scale : scale}, ${scale})`,
          }}
        >
          <svg width="240" height="240" viewBox="0 0 240 240" overflow="visible">
            <ellipse cx="120" cy="212" rx="68" ry="12" fill="rgba(0, 0, 0, 0.12)" />
            <g transform={`translate(0, ${floatY}) rotate(${headTilt} 120 120)`}>
              <path
                d="M 155 112 Q 214 118 206 140 Q 186 146 155 135 Z"
                fill={capColor}
                stroke="#111111"
                strokeWidth="5"
                strokeLinejoin="round"
              />
              <circle cx="52" cy="126" r="14" fill={skinColor} stroke="#111111" strokeWidth="5" />
              <circle cx="182" cy="126" r="14" fill={skinColor} stroke="#111111" strokeWidth="5" />
              <rect
                x="56"
                y="62"
                width="124"
                height="122"
                rx="58"
                fill={skinColor}
                stroke="#111111"
                strokeWidth="5"
              />
              <path
                d="M 52 104 C 52 50, 184 50, 184 104 Q 150 88 118 88 Q 84 88 52 104 Z"
                fill={capColor}
                stroke="#111111"
                strokeWidth="5"
                strokeLinejoin="round"
              />
              <rect x="95" y="76" width="46" height="16" rx="8" fill="#111111" />
              <path d="M 78 106 Q 94 98 108 106" fill="none" stroke="#111111" strokeWidth="5.5" strokeLinecap="round" />
              <path d="M 128 106 Q 144 98 158 106" fill="none" stroke="#111111" strokeWidth="5.5" strokeLinecap="round" />
              <ellipse cx="94" cy="122" rx="8" ry={9 * eyeScaleY} fill="#111111" />
              <ellipse cx="142" cy="122" rx="8" ry={9 * eyeScaleY} fill="#111111" />
              <circle cx="91" cy="119" r="2.5" fill="#FFFFFF" />
              <circle cx="139" cy="119" r="2.5" fill="#FFFFFF" />
              <path d="M 118 126 Q 124 138 114 142" fill="none" stroke="#111111" strokeWidth="3.5" strokeLinecap="round" />
              {mouthOpen > 0 ? (
                <ellipse cx="118" cy="158" rx="12" ry={mouthOpen} fill="#111111" />
              ) : pose === "sad" ? (
                <path d="M 102 164 Q 118 152 134 164" fill="none" stroke="#111111" strokeWidth="4.5" strokeLinecap="round" />
              ) : (
                <path d="M 98 154 Q 118 168 138 152" fill="none" stroke="#111111" strokeWidth="4.5" strokeLinecap="round" />
              )}
            </g>
          </svg>
        </div>
      </div>
    );
  }

  // Full-body Chibi character (chibi_full)
  const isWalking = pose === "walking";
  const walkCycle = Math.sin(frame * 0.28);
  const leftLegAngle = isWalking ? walkCycle * 26 : 0;
  const rightLegAngle = isWalking ? -walkCycle * 26 : 0;

  let rightArmAngle = isWalking ? -walkCycle * 22 : 12;
  if (pose === "pointing") rightArmAngle = interpolate(popSpring, [0, 1], [15, -100]);
  else if (pose === "talking") rightArmAngle = -35 + Math.sin(frame * 0.35) * 18;
  else if (pose === "shocked" || pose === "happy") rightArmAngle = -135;
  else if (pose === "thinking") rightArmAngle = -120;

  const leftArmAngle =
    pose === "shocked" || pose === "happy" ? 135 : isWalking ? walkCycle * 22 : -12;

  return (
    <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}>
      {renderLeaderLine()}
      <div
        style={{
          transform: `translate(-50%, -50%) scale(${flipX ? -scale : scale}, ${scale})`,
        }}
      >
        <svg width="280" height="400" viewBox="0 0 280 400" overflow="visible">
          <ellipse cx="140" cy="378" rx="56" ry="11" fill="rgba(0, 0, 0, 0.14)" />
          <g transform={`translate(0, ${floatY})`}>
            <g style={{ transformOrigin: "115px 175px", transform: `rotate(${leftArmAngle}deg)` }}>
              <rect x="104" y="170" width="20" height="82" rx="10" fill={skinColor} stroke="#111111" strokeWidth="4" />
            </g>
            <g style={{ transformOrigin: "126px 265px", transform: `rotate(${leftLegAngle}deg)` }}>
              <rect x="115" y="260" width="22" height="100" rx="10" fill="#2E4A6D" stroke="#111111" strokeWidth="4" />
            </g>
            <g style={{ transformOrigin: "154px 265px", transform: `rotate(${rightLegAngle}deg)` }}>
              <rect x="143" y="260" width="22" height="100" rx="10" fill="#3B5B84" stroke="#111111" strokeWidth="4" />
            </g>
            <rect x="102" y="160" width="76" height="114" rx="22" fill={primaryColor} stroke="#111111" strokeWidth="4" />
            <g transform={`rotate(${headTilt} 140 120)`}>
              <circle cx="140" cy="100" r="48" fill={skinColor} stroke="#111111" strokeWidth="4" />
              <path d="M 92 92 C 92 48, 188 48, 188 92 Q 140 78 92 92 Z" fill="#18181B" stroke="#111111" strokeWidth="4" />
              <rect x="108" y="92" width="26" height="18" rx="4" fill="none" stroke="#111111" strokeWidth="4" />
              <rect x="146" y="92" width="26" height="18" rx="4" fill="none" stroke="#111111" strokeWidth="4" />
              <line x1="134" y1="100" x2="146" y2="100" stroke="#111111" strokeWidth="4" />
              <ellipse cx="121" cy="101" rx="4" ry={5 * eyeScaleY} fill="#111111" />
              <ellipse cx="159" cy="101" rx="4" ry={5 * eyeScaleY} fill="#111111" />
              {mouthOpen > 0 ? (
                <ellipse cx="140" cy="126" rx="8" ry={mouthOpen * 0.7} fill="#111111" />
              ) : (
                <path d="M 128 124 Q 140 134 152 124" fill="none" stroke="#111111" strokeWidth="3.5" strokeLinecap="round" />
              )}
            </g>
            <g style={{ transformOrigin: "165px 175px", transform: `rotate(${rightArmAngle}deg)` }}>
              <rect x="155" y="170" width="20" height="82" rx="10" fill={skinColor} stroke="#111111" strokeWidth="4" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
};
