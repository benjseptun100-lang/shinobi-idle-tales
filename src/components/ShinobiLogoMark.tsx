import { useId } from "react";
import type { IntroAccentTint } from "./SakuraCanvas";

interface ShinobiLogoMarkProps {
  size?: "sm" | "md" | "lg";
  animateKey?: number;
  animated?: boolean;
  accentTint?: IntroAccentTint;
}

const ACCENT_PALETTE: Record<IntroAccentTint, { start: string; mid: string; end: string; glow: string }> = {
  crimson: {
    start: "#FB7185",
    mid: "#E11D48",
    end: "#9F1239",
    glow: "#E11D48",
  },
  azure: {
    start: "#7DD3FC",
    mid: "#0EA5E9",
    end: "#0369A1",
    glow: "#38BDF8",
  },
  amber: {
    start: "#FDE68A",
    mid: "#F59E0B",
    end: "#B45309",
    glow: "#F59E0B",
  },
};

export function ShinobiLogoMark({
  size = "lg",
  animateKey = 0,
  animated = true,
  accentTint = "crimson",
}: ShinobiLogoMarkProps) {
  const uid = useId().replace(/:/g, "");
  const accentId = `shinobi-accent-${uid}`;
  const goldId = `shinobi-gold-${uid}`;
  const auraId = `shinobi-aura-${uid}`;
  const sheenId = `shinobi-sheen-${uid}`;
  const clipId = `shinobi-clip-${uid}`;
  const palette = ACCENT_PALETTE[accentTint];

  const dimension =
    size === "lg"
      ? "h-28 w-28 sm:h-36 sm:w-36"
      : size === "md"
        ? "h-20 w-20"
        : "h-10 w-10 sm:h-11 sm:w-11";

  return (
    <div
      key={animateKey}
      className={`shinobi-logo-mark relative inline-flex shrink-0 items-center justify-center select-none ${dimension} ${
        animated ? "is-animated" : ""
      }`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 180 180"
        className="h-full w-full overflow-visible drop-shadow-[0_14px_34px_rgba(0,0,0,0.72)]"
      >
        <defs>
          <linearGradient id={accentId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.start} />
            <stop offset="48%" stopColor={palette.mid} />
            <stop offset="100%" stopColor={palette.end} />
          </linearGradient>
          <linearGradient id={goldId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="48%" stopColor="#F5B642" />
            <stop offset="100%" stopColor="#9A6214" />
          </linearGradient>
          <radialGradient id={auraId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.56" />
            <stop offset="44%" stopColor={palette.glow} stopOpacity="0.28" />
            <stop offset="100%" stopColor="#080B12" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="44%" stopColor="#FEF3C7" stopOpacity="0.06" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.62" />
            <stop offset="56%" stopColor="#FEF3C7" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <clipPath id={clipId}>
            <circle cx="90" cy="90" r="66" />
          </clipPath>
        </defs>

        {/* 1. Ambient Chakra Glow Bloom */}
        <circle
          cx="90"
          cy="90"
          r="84"
          fill={`url(#${auraId})`}
          className={animated ? "slm-bloom" : ""}
        />

        {/* 2. Expanding Shockwave Ripple on Lock-in */}
        {animated && (
          <>
            <circle
              cx="90"
              cy="90"
              r="56"
              fill="none"
              stroke={palette.start}
              strokeWidth="1.6"
              className="slm-ripple"
            />
            <circle
              cx="90"
              cy="90"
              r="56"
              fill="none"
              stroke="#FEF3C7"
              strokeWidth="1.1"
              className="slm-ripple slm-ripple-2"
            />
          </>
        )}

        {/* 3. Rotating Outer Sacred Ring */}
        <g className={animated ? "slm-orbit" : ""}>
          <circle
            cx="90"
            cy="90"
            r="67"
            fill="none"
            stroke={`url(#${goldId})`}
            strokeWidth="1.35"
            strokeOpacity="0.68"
            strokeDasharray="8 8 28 8"
          />
          <circle cx="90" cy="23" r="3" fill="#FFFBEB" fillOpacity="0.95" />
          <circle cx="90" cy="157" r="3" fill="#FFFBEB" fillOpacity="0.95" />
          <circle cx="23" cy="90" r="2.2" fill={palette.start} fillOpacity="0.9" />
          <circle cx="157" cy="90" r="2.2" fill={palette.start} fillOpacity="0.9" />
        </g>

        {/* 4. Inner Seal Disc with Smooth Draw-in Border */}
        <circle
          cx="90"
          cy="90"
          r="54"
          fill="rgba(8, 11, 18, 0.56)"
          className={animated ? "slm-disc" : ""}
        />
        <circle
          cx="90"
          cy="90"
          r="54"
          fill="none"
          stroke={`url(#${goldId})`}
          strokeWidth="1.25"
          strokeOpacity="0.52"
          pathLength={1}
          className={animated ? "slm-ring-draw" : ""}
        />

        {/* 5. Radial Chakra Burst Rays */}
        <g className={animated ? "slm-rays" : ""}>
          <line x1="90" y1="8" x2="90" y2="19" stroke="#FEF3C7" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="90" y1="161" x2="90" y2="172" stroke="#FEF3C7" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="8" y1="90" x2="19" y2="90" stroke="#FEF3C7" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="161" y1="90" x2="172" y2="90" stroke="#FEF3C7" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="31" y1="31" x2="40" y2="40" stroke={palette.start} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="149" y1="149" x2="140" y2="140" stroke={palette.start} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="149" y1="31" x2="140" y2="40" stroke="#FEF3C7" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="31" y1="149" x2="40" y2="140" stroke="#FEF3C7" strokeWidth="1.3" strokeLinecap="round" />
        </g>

        {/* 6. Dynamic Ink Brush Crescent + Gold Edge */}
        <path
          d="M 130 34 C 158 60, 158 118, 126 144 C 95 168, 42 156, 28 122 C 44 146, 92 152, 118 128 C 142 105, 144 62, 122 40 Z"
          fill={`url(#${accentId})`}
          fillOpacity="0.3"
          className={animated ? "slm-crescent-fill" : ""}
        />
        <path
          d="M 126 34 C 156 58, 157 116, 124 142 C 92 167, 42 154, 27 118"
          fill="none"
          stroke={`url(#${accentId})`}
          strokeWidth="6.5"
          strokeLinecap="round"
          pathLength={1}
          className={animated ? "slm-stroke-draw" : ""}
        />
        <path
          d="M 52 29 C 30 47, 23 76, 28 102"
          fill="none"
          stroke={`url(#${goldId})`}
          strokeWidth="2.6"
          strokeLinecap="round"
          pathLength={1}
          className={animated ? "slm-stroke-draw slm-stroke-delay" : ""}
        />

        {/* 7. Torii Gate Emblem with Smooth Dynamic Rise & Spring Settle */}
        <g className={animated ? "slm-torii" : ""}>
          <path d="M 41 64 Q 90 71 139 64 L 144 55 Q 90 63 36 55 Z" fill={`url(#${goldId})`} />
          <rect x="48" y="76" width="84" height="5.5" rx="1.5" fill={`url(#${accentId})`} />
          <rect x="85.5" y="65.5" width="9" height="12.5" rx="1" fill={`url(#${goldId})`} />
          <path d="M 60 66 L 56 124 L 64 124 L 67 66 Z" fill="#F8FAFC" />
          <path d="M 113 66 L 116 124 L 124 124 L 120 66 Z" fill="#F8FAFC" />
          <rect x="52.5" y="122" width="15" height="5" rx="1.2" fill={`url(#${accentId})`} />
          <rect x="112.5" y="122" width="15" height="5" rx="1.2" fill={`url(#${accentId})`} />
        </g>

        {/* 8. Diagonal Specular Metallic Sheen Sweep */}
        {animated && (
          <g clipPath={`url(#${clipId})`}>
            <rect
              x="-120"
              y="0"
              width="78"
              height="180"
              fill={`url(#${sheenId})`}
              className="slm-sheen"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
