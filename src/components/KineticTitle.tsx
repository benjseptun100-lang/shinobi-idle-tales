import { useId } from "react";
import type { IntroAccentTint } from "./SakuraCanvas";

interface KineticTitleProps {
  animateKey?: number;
  size?: "hero" | "intro";
  accentTint?: IntroAccentTint;
}

const TITLE_LETTERS = ["S", "H", "I", "N", "O", "B", "I"];

const SLASH_COLORS: Record<IntroAccentTint, { start: string; mid: string; end: string }> = {
  crimson: { start: "#881337", mid: "#E11D48", end: "#FB7185" },
  azure: { start: "#075985", mid: "#0EA5E9", end: "#7DD3FC" },
  amber: { start: "#92400E", mid: "#F59E0B", end: "#FDE68A" },
};

export function KineticTitle({
  animateKey = 0,
  size = "intro",
  accentTint = "crimson",
}: KineticTitleProps) {
  const uid = useId().replace(/:/g, "");
  const accentSlashId = `title-accent-slash-${uid}`;
  const goldSlashId = `title-gold-slash-${uid}`;
  const slashPalette = SLASH_COLORS[accentTint];

  const headlineSize =
    size === "intro"
      ? "text-[2.85rem] sm:text-7xl lg:text-[5.75rem]"
      : "text-4xl sm:text-6xl lg:text-7xl";

  return (
    <div key={animateKey} className="relative flex w-full max-w-full flex-col items-center text-center select-none">
      {/* Main SHINOBI kinetic display title */}
      <div className="relative inline-flex items-center justify-center px-5 sm:px-9 py-3 sm:py-4">
        {/* Crescent Brush Stroke behind letters */}
        <svg
          viewBox="0 0 420 130"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-4 -inset-y-2 h-[calc(100%+16px)] w-[calc(100%+32px)] overflow-visible"
        >
          <defs>
            <linearGradient id={accentSlashId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={slashPalette.start} stopOpacity="0.15" />
              <stop offset="48%" stopColor={slashPalette.mid} stopOpacity="0.95" />
              <stop offset="100%" stopColor={slashPalette.end} stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id={goldSlashId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
              <stop offset="52%" stopColor="#FEF3C7" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.18" />
            </linearGradient>
          </defs>
          <path
            d="M 300 18 C 368 14, 404 46, 388 80 C 370 116, 228 122, 58 110"
            fill="none"
            stroke={`url(#${accentSlashId})`}
            strokeWidth="6.5"
            strokeLinecap="round"
            className="anim-brush-draw"
          />
          <path
            d="M 42 22 C 136 12, 244 10, 316 18"
            fill="none"
            stroke={`url(#${goldSlashId})`}
            strokeWidth="2.5"
            strokeLinecap="round"
            className="anim-brush-draw"
            style={{ animationDelay: "0.24s" }}
          />
        </svg>

        {/* Staggered per-letter motion reveal */}
        <h1
          className={`relative z-10 font-extrabold tracking-[0.16em] pl-[0.16em] leading-none text-white drop-shadow-[0_14px_36px_rgba(0,0,0,0.95)] ${headlineSize}`}
          style={{ fontFamily: "'Cinzel', Georgia, serif" }}
        >
          {TITLE_LETTERS.map((char, index) => (
            <span
              key={`${char}-${index}`}
              className="anim-letter-reveal inline-block bg-gradient-to-b from-[#FFFDF7] via-[#FDE8BE] to-[#C8A15A] bg-clip-text text-transparent"
              style={{ animationDelay: `${index * 62}ms` }}
            >
              {char}
            </span>
          ))}
        </h1>

        {/* Dedicated overflow-hidden mask ONLY for the diagonal specular sheen */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          <div className="anim-sheen-sweep absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-amber-100/55 to-transparent blur-[2px]" />
        </div>
      </div>

      {/* Hairline Divider + IDLE CHRONICLES Tracked Subtitle */}
      <div className="mt-1.5 flex w-full max-w-md items-center justify-center gap-3 sm:gap-4 px-4">
        <span
          aria-hidden="true"
          className="anim-rule-expand h-px flex-1 origin-right bg-gradient-to-r from-transparent to-amber-300/85"
        />
        <p
          className="anim-subtitle-expand text-[11px] sm:text-sm font-bold uppercase text-amber-200 whitespace-nowrap tracking-[0.26em]"
          style={{ fontFamily: "'Cinzel', Georgia, serif" }}
        >
          Idle Chronicles
        </p>
        <span
          aria-hidden="true"
          className="anim-rule-expand h-px flex-1 origin-left bg-gradient-to-l from-transparent to-amber-300/85"
        />
      </div>
    </div>
  );
}
