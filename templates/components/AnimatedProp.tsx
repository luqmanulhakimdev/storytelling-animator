import React from "react";
import {
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";

const { fontFamily: montserratFont } = loadFont("normal", {
  weights: ["700", "900"],
  subsets: ["latin"],
});

export type PropType =
  | "lightbulb"
  | "airplane"
  | "chart_up"
  | "question_mark"
  | "warning_sign"
  | "target"
  | "clock"
  | "money"
  | "brain"
  | "rocket"
  | "shield"
  | "heart"
  | "stat_card"
  | "custom_image";

export type PropEntrance = "pop" | "slide_up" | "slide_left" | "drop";

export interface AnimatedPropProps {
  type: PropType;
  x?: number;
  y?: number;
  scale?: number;
  delayFrames?: number;
  entrance?: PropEntrance;
  color?: string;
  accentColor?: string;
  playSfx?: boolean;
  sfxFile?: string;
  floatAnimation?: boolean;
  // Extra props for stat_card and custom_image
  label?: string;
  value?: number;
  suffix?: string;
  imageSrc?: string;
}

export const AnimatedProp: React.FC<AnimatedPropProps> = ({
  type,
  x = 540,
  y = 650,
  scale = 1,
  delayFrames = 0,
  entrance = "pop",
  color = "#F4A261",
  accentColor = "#E76F51",
  playSfx = true,
  sfxFile = "sfx/pop.mp3",
  floatAnimation = true,
  label = "STAT",
  value = 100,
  suffix = "%",
  imageSrc,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - delayFrames;
  if (localFrame < 0) {
    return null;
  }

  const entranceSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 11, stiffness: 210, mass: 0.7 },
  });

  let translateX = 0;
  let translateY = 0;
  let currentScale = scale;

  if (entrance === "pop") {
    currentScale = interpolate(entranceSpring, [0, 1], [0, scale]);
  } else if (entrance === "slide_up") {
    translateY = interpolate(entranceSpring, [0, 1], [90, 0]);
    currentScale = interpolate(entranceSpring, [0, 1], [0.85, scale]);
  } else if (entrance === "slide_left") {
    translateX = interpolate(entranceSpring, [0, 1], [140, 0]);
  } else if (entrance === "drop") {
    translateY = interpolate(entranceSpring, [0, 1], [-140, 0]);
  }

  const floatOffsetY = floatAnimation ? Math.sin(localFrame * 0.12) * 8 : 0;
  const floatRotate = floatAnimation ? Math.sin(localFrame * 0.08) * 3 : 0;

  const opacity = interpolate(localFrame, [0, 6], [0, 1], {
    extrapolateRight: "clamp",
  });

  const renderContent = () => {
    if (type === "custom_image" && imageSrc) {
      return (
        <Img
          src={imageSrc.startsWith("http") ? imageSrc : staticFile(imageSrc)}
          style={{ width: 220, height: 220, objectFit: "contain" }}
        />
      );
    }

    if (type === "stat_card") {
      const countProgress = interpolate(localFrame, [4, 38], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const displayValue = Math.round(value * countProgress);
      return (
        <div
          style={{
            minWidth: 260,
            padding: "22px 32px",
            borderRadius: 24,
            backgroundColor: "#1E293B",
            border: `5px solid ${color}`,
            textAlign: "center",
            fontFamily: montserratFont,
            color: "#FFFFFF",
          }}
        >
          <div style={{ fontSize: 64, fontWeight: 900, color: accentColor, lineHeight: 1.05 }}>
            {displayValue}
            {suffix}
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, opacity: 0.9, marginTop: 6 }}>{label}</div>
        </div>
      );
    }

    return (
      <svg width="200" height="200" viewBox="0 0 200 200" overflow="visible">
        {renderIcon()}
      </svg>
    );
  };

  const renderIcon = () => {
    switch (type) {
      case "lightbulb":
        return (
          <g>
            <g stroke={color} strokeWidth="6" strokeLinecap="round">
              <line x1="100" y1="15" x2="100" y2="32" />
              <line x1="42" y1="38" x2="54" y2="50" />
              <line x1="158" y1="38" x2="146" y2="50" />
              <line x1="22" y1="92" x2="38" y2="92" />
              <line x1="178" y1="92" x2="162" y2="92" />
            </g>
            <path
              d="M65 95 C65 65, 135 65, 135 95 C135 115, 118 125, 118 142 L82 142 C82 125, 65 115, 65 95 Z"
              fill={color}
              stroke="#1E2433"
              strokeWidth="5"
            />
            <path
              d="M90 142 L90 112 L100 102 L110 112 L110 142"
              fill="none"
              stroke="#1E2433"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <rect
              x="80"
              y="142"
              width="40"
              height="24"
              rx="6"
              fill="#94A3B8"
              stroke="#1E2433"
              strokeWidth="5"
            />
          </g>
        );
      case "airplane":
        return (
          <g transform="rotate(-12 100 100)">
            <path
              d="M35 105 L165 105 L145 122 L55 122 Z"
              fill={accentColor}
              stroke="#1E2433"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <ellipse cx="100" cy="100" rx="22" ry="65" fill="#E2E8F0" stroke="#1E2433" strokeWidth="5" />
            <ellipse cx="100" cy="72" rx="10" ry="18" fill="#38BDF8" />
            <path
              d="M70 155 L130 155 L118 168 L82 168 Z"
              fill={color}
              stroke="#1E2433"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <circle cx="52" cy="112" r="5" fill="#EF4444" />
            <circle cx="148" cy="112" r="5" fill="#EF4444" />
            <circle cx="88" cy="160" r="4" fill="#EF4444" />
          </g>
        );
      case "chart_up":
        return (
          <g>
            <rect x="25" y="30" width="150" height="140" rx="18" fill="#1E293B" stroke="#334155" strokeWidth="5" />
            <rect x="48" y="115" width="22" height="35" rx="4" fill="#64748B" />
            <rect x="88" y="92" width="22" height="58" rx="4" fill={color} />
            <rect x="128" y="60" width="22" height="90" rx="4" fill={accentColor} />
            <path
              d="M48 102 L98 76 L142 46"
              fill="none"
              stroke="#10B981"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polygon points="148,42 132,43 142,56" fill="#10B981" />
          </g>
        );
      case "question_mark":
        return (
          <g>
            <circle cx="100" cy="100" r="68" fill={accentColor} stroke="#1E2433" strokeWidth="6" />
            <text
              x="100"
              y="128"
              textAnchor="middle"
              fontFamily={montserratFont}
              fontWeight="900"
              fontSize="88"
              fill="#FFFFFF"
            >
              ?
            </text>
          </g>
        );
      case "warning_sign":
        return (
          <g>
            <polygon
              points="100,28 175,162 25,162"
              fill={color}
              stroke="#1E2433"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <rect x="93" y="72" width="14" height="50" rx="7" fill="#1E2433" />
            <circle cx="100" cy="140" r="8" fill="#1E2433" />
          </g>
        );
      case "target":
        return (
          <g>
            <circle cx="100" cy="100" r="70" fill="#FFFFFF" stroke="#1E2433" strokeWidth="5" />
            <circle cx="100" cy="100" r="48" fill={accentColor} />
            <circle cx="100" cy="100" r="24" fill="#FFFFFF" />
            <circle cx="100" cy="100" r="10" fill={accentColor} />
          </g>
        );
      case "clock":
        return (
          <g>
            <circle cx="100" cy="100" r="68" fill="#F8FAFC" stroke="#1E2433" strokeWidth="6" />
            <circle cx="100" cy="100" r="54" fill="none" stroke={color} strokeWidth="4" />
            <line x1="100" y1="100" x2="100" y2="58" stroke="#1E2433" strokeWidth="7" strokeLinecap="round" />
            <line x1="100" y1="100" x2="132" y2="112" stroke={accentColor} strokeWidth="6" strokeLinecap="round" />
            <circle cx="100" cy="100" r="7" fill="#1E2433" />
          </g>
        );
      case "money":
        return (
          <g>
            <rect x="26" y="54" width="148" height="92" rx="16" fill="#10B981" stroke="#1E2433" strokeWidth="6" />
            <circle cx="100" cy="100" r="28" fill="#059669" stroke="#ECFDF5" strokeWidth="4" />
            <text
              x="100"
              y="112"
              textAnchor="middle"
              fontFamily={montserratFont}
              fontWeight="900"
              fontSize="36"
              fill="#FFFFFF"
            >
              $
            </text>
          </g>
        );
      case "brain":
        return (
          <g>
            <circle cx="78" cy="95" r="36" fill="#F472B6" stroke="#1E2433" strokeWidth="5" />
            <circle cx="122" cy="95" r="36" fill="#F472B6" stroke="#1E2433" strokeWidth="5" />
            <circle cx="88" cy="68" r="26" fill="#F472B6" stroke="#1E2433" strokeWidth="5" />
            <circle cx="112" cy="68" r="26" fill="#F472B6" stroke="#1E2433" strokeWidth="5" />
            <line x1="100" y1="54" x2="100" y2="132" stroke="#1E2433" strokeWidth="4" />
          </g>
        );
      case "rocket":
        return (
          <g transform="rotate(25 100 100)">
            <polygon points="100,25 128,85 72,85" fill={accentColor} stroke="#1E2433" strokeWidth="5" />
            <rect x="76" y="80" width="48" height="65" rx="12" fill="#E2E8F0" stroke="#1E2433" strokeWidth="5" />
            <circle cx="100" cy="104" r="12" fill="#38BDF8" stroke="#1E2433" strokeWidth="4" />
            <polygon points="76,120 52,150 76,144" fill={color} stroke="#1E2433" strokeWidth="4" />
            <polygon points="124,120 148,150 124,144" fill={color} stroke="#1E2433" strokeWidth="4" />
            <polygon points="88,146 112,146 100,178" fill="#F59E0B" />
          </g>
        );
      case "shield":
        return (
          <g>
            <path
              d="M100 28 L162 52 L162 104 C162 142 132 164 100 176 C68 164 38 142 38 104 L38 52 Z"
              fill={color}
              stroke="#1E2433"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <polyline
              points="76,104 94,122 128,82"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      case "heart":
        return (
          <path
            d="M100 164 C100 164 34 122 34 74 C34 50 52 36 72 36 C86 36 96 44 100 54 C104 44 114 36 128 36 C148 36 166 50 166 74 C166 122 100 164 100 164 Z"
            fill={accentColor}
            stroke="#1E2433"
            strokeWidth="6"
            strokeLinejoin="round"
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      {playSfx && (
        <Sequence from={delayFrames} durationInFrames={30}>
          <Audio src={staticFile(sfxFile)} volume={0.65} />
        </Sequence>
      )}
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          opacity,
          transform: `translate(-50%, -50%) translate(${translateX}px, ${
            translateY + floatOffsetY
          }px) scale(${currentScale}) rotate(${floatRotate}deg)`,
          pointerEvents: "none",
          filter: "drop-shadow(0px 14px 20px rgba(0, 0, 0, 0.35))",
        }}
      >
        {renderContent()}
      </div>
    </>
  );
};
