import { useCallback, useEffect, useRef, useState } from "react";
import {
  Flag,
  Flame,
  Music,
  Pause,
  Play,
  RotateCcw,
  Shield,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  ChevronRight,
} from "lucide-react";
import toriiSanctuaryArt from "@/src/assets/images/intro_torii_sanctuary_1798250656871.jpg";
import heroHorizonArt from "@/src/assets/images/intro_hero_horizon_1798250657497.jpg";
import { playChordFx } from "../utils/soundFx";
import {
  INTRO_SOUNDTRACK_SUGGESTIONS,
  loadIntroTrackId,
  saveIntroTrackId,
  startIntroSoundtrack,
  type IntroTrackId,
} from "@/src/lib/intro-audio";
import { KineticTitle } from "./KineticTitle";
import { SakuraCanvas, type IntroAccentTint } from "./SakuraCanvas";
import { ShinobiLogoMark } from "./ShinobiLogoMark";

const KEY_ART_URL = "/assets/aistudio/1FD3EC9C-5F46-4C2E-9F30-EA2BCDCFE75C_03b018f8.png";

export type IntroPhase = "seal" | "triad" | "title" | "exiting";

interface CinematicIntroProps {
  isOpen: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: () => void;
}

const WAYS: Array<{
  id: IntroAccentTint;
  label: string;
  tagline: string;
  icon: typeof Wind;
  activeClass: string;
  auraClass: string;
  ctaClass: string;
}> = [
  {
    id: "azure",
    label: "Vent d'Azur",
    tagline: "Vitesse fulgurante, esquives et enchaînements de chakra pur.",
    icon: Wind,
    activeClass: "border-sky-400/80 bg-sky-500/20 text-sky-100 shadow-[0_0_24px_rgba(56,189,248,0.28)]",
    auraClass: "from-sky-500/22 via-transparent to-transparent",
    ctaClass: "bg-gradient-to-r from-sky-500 via-sky-400 to-cyan-300 text-slate-950 shadow-[0_10px_32px_rgba(14,165,233,0.42)] hover:brightness-110",
  },
  {
    id: "amber",
    label: "Flamme Solaire",
    tagline: "Frappes brûlantes, éclats critiques et aura de commandement.",
    icon: Flame,
    activeClass: "border-amber-300/85 bg-amber-500/20 text-amber-50 shadow-[0_0_24px_rgba(245,158,11,0.3)]",
    auraClass: "from-amber-500/24 via-transparent to-transparent",
    ctaClass: "bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-200 text-slate-950 shadow-[0_10px_32px_rgba(245,158,11,0.45)] hover:brightness-110",
  },
  {
    id: "crimson",
    label: "Poing Écarlate",
    tagline: "Volonté indomptable, contres décisifs et assauts dévastateurs.",
    icon: Shield,
    activeClass: "border-rose-400/85 bg-rose-500/22 text-rose-50 shadow-[0_0_24px_rgba(225,29,72,0.32)]",
    auraClass: "from-rose-600/25 via-transparent to-transparent",
    ctaClass: "bg-gradient-to-r from-rose-600 via-rose-500 to-amber-400 text-white shadow-[0_10px_32px_rgba(225,29,72,0.45)] hover:brightness-110",
  },
];

const HIGHLIGHTS = [
  { icon: Flag, label: "6 arènes & boss de chapitre" },
  { icon: Sparkles, label: "24 shinobis à éveiller" },
  { icon: Shield, label: "Tour, Raid & podium cloud" },
];

const TIMELINE_END_MS = 4150;
const TRIAD_AT_MS = 1850;
const TITLE_AT_MS = 3850;

function phaseAtTime(ms: number): IntroPhase {
  if (ms >= TITLE_AT_MS) return "title";
  if (ms >= TRIAD_AT_MS) return "triad";
  return "seal";
}

function startTimeForPhase(target: "seal" | "triad" | "title"): number {
  if (target === "triad") return TRIAD_AT_MS;
  if (target === "title") return TITLE_AT_MS;
  return 0;
}

export function CinematicIntro({
  isOpen,
  soundEnabled,
  onToggleSound,
  onComplete,
}: CinematicIntroProps) {
  const [phase, setPhase] = useState<IntroPhase>("seal");
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [runKey, setRunKey] = useState(1);
  const [selectedWay, setSelectedWay] = useState<IntroAccentTint>("crimson");
  const [trackId, setTrackId] = useState<IntroTrackId>(() => loadIntroTrackId());
  const [entered, setEntered] = useState(false);

  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const skipTimerRef = useRef<number | null>(null);
  const scoreHandleRef = useRef<{ stop: (fadeMs?: number) => void } | null>(null);
  const phaseRef = useRef<IntroPhase>("seal");
  const rootRef = useRef<HTMLDivElement | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  const trackIdRef = useRef<IntroTrackId>(trackId);
  trackIdRef.current = trackId;

  const handlePointerMove = useCallback((clientX: number, clientY: number) => {
    const el = rootRef.current;
    if (!el) return;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    const nx = Math.max(-1, Math.min(1, (clientX / w) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, (clientY / h) * 2 - 1));
    el.style.setProperty("--intro-px", nx.toFixed(3));
    el.style.setProperty("--intro-py", ny.toFixed(3));
    el.style.setProperty("--intro-gx", `${Math.round((clientX / w) * 100)}%`);
    el.style.setProperty("--intro-gy", `${Math.round((clientY / h) * 100)}%`);
  }, []);

  const stopScore = useCallback((fadeMs = 0) => {
    scoreHandleRef.current?.stop(fadeMs);
    scoreHandleRef.current = null;
  }, []);

  const triggerScore = useCallback(
    (id: IntroTrackId) => {
      stopScore();
      if (!soundEnabledRef.current) return;
      scoreHandleRef.current = startIntroSoundtrack(id);
    },
    [stopScore]
  );

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
    if (!soundEnabled) stopScore();
  }, [soundEnabled, stopScore]);

  useEffect(() => () => stopScore(), [stopScore]);

  const finishOnce = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (skipTimerRef.current !== null) {
      window.clearTimeout(skipTimerRef.current);
      skipTimerRef.current = null;
    }
    onComplete();
  }, [onComplete]);

  const handleEnterGame = useCallback(() => {
    if (completedRef.current || skipTimerRef.current !== null) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const exitMs = prefersReduced ? 140 : 720;
    phaseRef.current = "exiting";
    setPhase("exiting");
    stopScore(prefersReduced ? 0 : 520);
    skipTimerRef.current = window.setTimeout(() => {
      skipTimerRef.current = null;
      finishOnce();
    }, exitMs);
  }, [finishOnce, stopScore]);

  const handleJumpPhase = useCallback((target: "seal" | "triad" | "title") => {
    if (skipTimerRef.current !== null) {
      window.clearTimeout(skipTimerRef.current);
      skipTimerRef.current = null;
    }
    const nextElapsed = startTimeForPhase(target);
    elapsedRef.current = nextElapsed;
    lastFrameRef.current = null;
    phaseRef.current = target;
    setPhase(target);
    setProgress(target === "title" ? 100 : (nextElapsed / TIMELINE_END_MS) * 100);
    setPaused(target === "title");
    setRunKey((k) => k + 1);
    if (target === "seal") {
      triggerScore(trackId);
    } else if (target === "triad") {
      playChordFx([392.0, 493.88, 587.33], soundEnabledRef.current);
    } else if (target === "title") {
      playChordFx([440.0, 554.37, 659.25], soundEnabledRef.current);
    }
  }, [trackId, triggerScore]);

  // Reset cleanly whenever intro opens
  useEffect(() => {
    if (!isOpen) return;
    completedRef.current = false;
    if (skipTimerRef.current !== null) {
      window.clearTimeout(skipTimerRef.current);
      skipTimerRef.current = null;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      elapsedRef.current = TITLE_AT_MS;
      phaseRef.current = "title";
      setPhase("title");
      setPaused(true);
      setProgress(100);
      setEntered(true);
      setRunKey((k) => k + 1);
      return () => {
        stopScore();
        if (skipTimerRef.current !== null) {
          window.clearTimeout(skipTimerRef.current);
          skipTimerRef.current = null;
        }
      };
    }

    elapsedRef.current = 0;
    lastFrameRef.current = null;
    phaseRef.current = "seal";
    setPhase("seal");
    setPaused(false);
    setProgress(0);
    setEntered(false);
    setRunKey((k) => k + 1);

    if (soundEnabledRef.current) {
      triggerScore(trackIdRef.current);
    }

    let rafOuter = 0;
    let rafInner = 0;
    rafOuter = window.requestAnimationFrame(() => {
      rafInner = window.requestAnimationFrame(() => {
        setEntered(true);
      });
    });

    return () => {
      window.cancelAnimationFrame(rafOuter);
      window.cancelAnimationFrame(rafInner);
      stopScore();
      if (skipTimerRef.current !== null) {
        window.clearTimeout(skipTimerRef.current);
        skipTimerRef.current = null;
      }
    };
  }, [isOpen, stopScore, triggerScore]);

  // Smooth RAF sequence that advances Act I -> Act II -> holds gracefully on Act III title screen
  useEffect(() => {
    if (!isOpen || paused || phase === "title" || phase === "exiting") {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const step = (now: number) => {
      if (completedRef.current) return;
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      } else {
        const delta = Math.min(80, now - lastFrameRef.current);
        lastFrameRef.current = now;
        elapsedRef.current = Math.min(TIMELINE_END_MS, elapsedRef.current + delta);

        const nextProgress = Math.min(100, (elapsedRef.current / TITLE_AT_MS) * 100);
        setProgress(nextProgress);

        const nextPhase = phaseAtTime(elapsedRef.current);
        if (nextPhase !== phaseRef.current) {
          phaseRef.current = nextPhase;
          setPhase(nextPhase);
          if (nextPhase === "triad") playChordFx([392.0, 493.88, 587.33], soundEnabledRef.current);
          if (nextPhase === "title") {
            playChordFx([440.0, 554.37, 659.25], soundEnabledRef.current);
            setProgress(100);
            return;
          }
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, paused, phase]);

  // Keyboard shortcuts while intro is open
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleEnterGame();
      } else if (e.key === " " && phaseRef.current !== "title") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === "Enter" && phaseRef.current === "title") {
        e.preventDefault();
        handleEnterGame();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleEnterGame]);

  if (!isOpen) return null;

  const showTriad = phase === "triad";
  const showTitle = phase === "title" || phase === "exiting";
  const activeWay = WAYS.find((w) => w.id === selectedWay) ?? WAYS[2];

  const isExiting = phase === "exiting";
  const showVeil = !entered || isExiting;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Introduction cinématique de Shinobi Idle Chronicles"
      onPointerMove={(e) => handlePointerMove(e.clientX, e.clientY)}
      onPointerLeave={() => handlePointerMove((window.innerWidth || 1) / 2, (window.innerHeight || 1) / 2)}
      className={`intro-root fixed inset-0 z-50 flex h-[100dvh] w-full max-w-full flex-col items-center justify-center overflow-hidden bg-[#080B12] transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isExiting
          ? "pointer-events-none opacity-0"
          : entered
            ? "opacity-100"
            : "opacity-0"
      }`}
    >
      {/* Shoji Sliding Lattice Curtains (Opening & Closing Sanctuary Reveal) */}
      <div
        aria-hidden="true"
        className={`intro-shoji-curtain is-left ${entered && !isExiting ? "is-open" : ""}`}
      >
        <span className="shoji-seal-half">忍</span>
      </div>
      <div
        aria-hidden="true"
        className={`intro-shoji-curtain is-right ${entered && !isExiting ? "is-open" : ""}`}
      >
        <span className="shoji-seal-half">傳</span>
      </div>

      {/* Cinematic Opening / Closing Fade Curtain */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 bg-[#05070D] transition-opacity ${
          isExiting
            ? "duration-700 ease-[cubic-bezier(0.4,0,0.2,1)]"
            : "duration-[780ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        } ${showVeil ? "opacity-100" : "opacity-0"}`}
      />

      {/* Luminous Diagonal Cut Flash between Acts */}
      <div
        key={`act-slash-${phase}-${runKey}`}
        aria-hidden="true"
        className={`intro-act-slash tint-${selectedWay} ${phase === "exiting" ? "is-hidden" : ""}`}
      />

      {/* Pointer / Touch Responsive Specular Aura */}
      <div aria-hidden="true" className={`intro-pointer-glow tint-${selectedWay}`} />

      {/* ACT I Backdrop: Moonlit Torii Sanctuary */}
      <div
        aria-hidden="true"
        className={`intro-parallax-bg absolute inset-0 transition-opacity duration-700 ${
          phase === "seal" ? "opacity-100" : "opacity-0"
        }`}
      >
        <img
          src={toriiSanctuaryArt}
          alt=""
          className={`h-full w-full object-cover object-center ${
            phase === "seal" ? "anim-kenburns-slow" : ""
          }`}
        />
      </div>

      {/* ACT II Backdrop: Diagonal Tri-Panel Clan Slash */}
      <div
        key={`triad-${runKey}`}
        className={`absolute inset-0 transition-opacity duration-700 ${
          showTriad ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {(showTriad || phase === "seal") && (
          <>
            <div
              className={showTriad ? "anim-slice-left absolute inset-0" : "absolute inset-0 opacity-0"}
              style={{ clipPath: "polygon(0 0, 41% 0, 27% 100%, 0 100%)" }}
            >
              <img
                src={KEY_ART_URL}
                alt="Voie du Vent d'Azur"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div
              className={showTriad ? "anim-slice-center absolute inset-0" : "absolute inset-0 opacity-0"}
              style={{ clipPath: "polygon(40.5% 0, 72.5% 0, 58.5% 100%, 26.5% 100%)" }}
            >
              <img
                src={KEY_ART_URL}
                alt="Voie de la Flamme Solaire"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div
              className={showTriad ? "anim-slice-right absolute inset-0" : "absolute inset-0 opacity-0"}
              style={{ clipPath: "polygon(72% 0, 100% 0, 100% 100%, 58% 100%)" }}
            >
              <img
                src={KEY_ART_URL}
                alt="Voie du Poing Écarlate"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>

            {showTriad && (
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="anim-energy-flash pointer-events-none absolute inset-0 h-full w-full"
              >
                <defs>
                  <linearGradient id="intro-seam-left" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.95" />
                    <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                    <stop offset="100%" stopColor="#FDE68A" stopOpacity="0.95" />
                  </linearGradient>
                  <linearGradient id="intro-seam-right" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.95" />
                    <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                    <stop offset="100%" stopColor="#FB7185" stopOpacity="0.95" />
                  </linearGradient>
                </defs>
                <line x1="40.8" y1="0" x2="26.8" y2="100" stroke="url(#intro-seam-left)" strokeWidth="0.55" vectorEffect="non-scaling-stroke" />
                <line x1="72.2" y1="0" x2="58.2" y2="100" stroke="url(#intro-seam-right)" strokeWidth="0.55" vectorEffect="non-scaling-stroke" />
              </svg>
            )}
          </>
        )}
      </div>

      {/* ACT III Backdrop: Panoramic Shinobi Village Horizon */}
      <div
        aria-hidden="true"
        className={`intro-parallax-bg absolute inset-0 transition-opacity duration-900 ${
          showTitle ? "opacity-100" : "opacity-0"
        }`}
      >
        <img
          src={heroHorizonArt}
          alt=""
          className={`h-full w-full object-cover object-center transition-transform duration-[5200ms] ease-out ${
            showTitle ? "scale-105" : "scale-100"
          }`}
        />
      </div>

      {/* Dynamic Way Aura + Measured Contrast Scrim */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-t transition-colors duration-700 ${activeWay.auraClass} ${
          phase === "seal"
            ? "from-[#080B12]/90 via-[#080B12]/38 to-[#080B12]/58"
            : showTriad
              ? "from-[#080B12]/92 via-[#080B12]/28 to-[#080B12]/52"
              : "from-[#080B12]/95 via-[#080B12]/56 to-[#080B12]/54"
        }`}
      />
      {/* Breathing horizon mist + opening anamorphic light flare */}
      <div aria-hidden="true" className={`intro-horizon-mist tint-${selectedWay}`} />
      <div key={`flare-${runKey}-${phase === "seal" ? "s" : "t"}`} aria-hidden="true" className="intro-anamorphic-sweep" />
      {phase === "seal" && (
        <div key={`kanji-${runKey}`} aria-hidden="true" className="intro-kanji-seal">
          忍
        </div>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,11,18,0.08)_0%,rgba(8,11,18,0.72)_80%,rgba(8,11,18,0.92)_100%)]"
      />

      {/* Drifting Sakura & Way-Tinted Chakra Embers */}
      <SakuraCanvas active={isOpen} density={36} accentTint={showTitle ? selectedWay : "crimson"} />

      {/* Top Minimal Floating Controls (soundtrack selector + audio + skip) */}
      <div className="intro-dock-top absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 pt-[max(14px,env(safe-area-inset-top))] sm:px-6 sm:pt-5">
        <div
          role="group"
          aria-label="Suggestions de bande sonore rythmée"
          className="flex items-center gap-1 rounded-full border border-white/15 bg-[#080B12]/72 p-1 backdrop-blur-md max-w-[66vw] overflow-x-auto"
        >
          <Music className="ml-2 mr-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
          {INTRO_SOUNDTRACK_SUGGESTIONS.map((t) => {
            const active = t.id === trackId;
            return (
              <button
                key={t.id}
                type="button"
                title={`${t.title} · ${t.bpm} BPM — ${t.mood}`}
                onClick={() => {
                  setTrackId(t.id);
                  saveIntroTrackId(t.id);
                  if (!soundEnabledRef.current) onToggleSound();
                  soundEnabledRef.current = true;
                  triggerScore(t.id);
                }}
                className={`min-h-[28px] rounded-full px-2.5 text-[10px] sm:text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "bg-amber-400/24 text-amber-200 border border-amber-300/45"
                    : "text-slate-300 hover:text-white border border-transparent"
                }`}
              >
                {t.title} · {t.bpm}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const nextOn = !soundEnabled;
              onToggleSound();
              if (nextOn) {
                soundEnabledRef.current = true;
                triggerScore(trackId);
              } else {
                stopScore();
              }
            }}
            aria-label={soundEnabled ? "Couper les effets sonores" : "Activer les effets sonores"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#080B12]/72 text-slate-100 backdrop-blur-md transition-colors hover:border-amber-300/60 hover:text-amber-200 cursor-pointer shrink-0"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {!showTitle && (
            <button
              type="button"
              onClick={handleEnterGame}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-[#080B12]/72 px-4 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:border-amber-300/65 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Passer</span>
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Center Stage */}
      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center justify-center overflow-hidden px-5 pb-20 pt-14 sm:pb-24 text-center">
        <div
          className={`intro-emblem-stage intro-parallax-emblem ${
            showTriad
              ? "is-triad"
              : showTitle
                ? "is-title"
                : "is-seal"
          }`}
        >
          <ShinobiLogoMark
            size="lg"
            animateKey={runKey}
            animated
            accentTint={showTitle ? selectedWay : "crimson"}
          />
        </div>

        {/* Stable vertical slot so the emblem never jumps between Act I, II and III */}
        <div className="intro-act-slot flex w-full flex-col items-center justify-start">

        {/* ACT I Hook · Dynamic Logo Wordmark Reveal */}
        {phase === "seal" && (
          <div key={`hook-${runKey}`} className="mt-6 flex flex-col items-center gap-2.5">
            <span
              className="slm-wordmark text-2xl sm:text-4xl font-bold tracking-[0.28em] text-amber-100 drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]"
              style={{ fontFamily: "'Cinzel', Georgia, serif" }}
            >
              SHINOBI
            </span>
            <span className="slm-rule h-[1px] w-28 bg-gradient-to-r from-transparent via-amber-300/85 to-transparent" />
            <span
              className="slm-subfade text-[10px] sm:text-xs font-bold uppercase tracking-[0.34em] text-amber-300/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
              style={{ fontFamily: "'Cinzel', Georgia, serif" }}
            >
              Sanctuaire de l&apos;Aube
            </span>
            <p className="slm-tagline max-w-md text-sm sm:text-lg font-medium text-slate-100/95 drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)]">
              Sous la lune pourpre, trois voies s&apos;éveillent.
            </p>
          </div>
        )}

        {/* ACT II Triad Callouts */}
        {showTriad && (
          <div
            key={`triad-labels-${runKey}`}
            className="mt-4 grid w-full max-w-xl grid-cols-3 gap-2 sm:gap-6 px-2 text-center drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]"
          >
            <div className="intro-triad-item flex flex-col items-center gap-1" style={{ animationDelay: "120ms" }}>
              <Wind className="h-4 w-4 sm:h-5 sm:w-5 text-sky-300" />
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.16em] text-sky-200">
                Vent d&apos;Azur
              </span>
            </div>
            <div className="intro-triad-item flex flex-col items-center gap-1" style={{ animationDelay: "260ms" }}>
              <Flame className="h-4 w-4 sm:h-5 sm:w-5 text-amber-300" />
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.16em] text-amber-200">
                Flamme Solaire
              </span>
            </div>
            <div className="intro-triad-item flex flex-col items-center gap-1" style={{ animationDelay: "400ms" }}>
              <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-rose-300" />
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.16em] text-rose-200">
                Poing Écarlate
              </span>
            </div>
          </div>
        )}

        {/* ACT III Interactive Title Screen */}
        {showTitle && (
          <div key={`title-stage-${runKey}`} className="mt-1 sm:mt-2 flex w-full flex-col items-center anim-fade-up">
            <KineticTitle animateKey={runKey} size="intro" accentTint={selectedWay} />

            {/* Game promise highlights (clean unboxed horizontal band) */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] sm:text-xs font-medium text-slate-200/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
              {HIGHLIGHTS.map(({ icon: Icon, label }, idx) => (
                <span
                  key={label}
                  className="intro-highlight-item inline-flex items-center gap-1.5 whitespace-nowrap"
                  style={{ animationDelay: `${180 + idx * 95}ms` }}
                >
                  <Icon className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  <span>{label}</span>
                </span>
              ))}
            </div>

            {/* Interactive Way Selector (shifts aura, embers & title slash) */}
            <div className="mt-5 flex flex-col items-center gap-2.5 w-full max-w-lg">
              <div
                role="group"
                aria-label="Choisir l'ambiance de votre voie"
                className="grid w-full grid-cols-3 gap-2"
              >
                {WAYS.map((way, idx) => {
                  const Icon = way.icon;
                  const active = way.id === selectedWay;
                  return (
                    <button
                      key={way.id}
                      type="button"
                      style={{ animationDelay: `${300 + idx * 80}ms` }}
                      onClick={() => {
                        setSelectedWay(way.id);
                        playChordFx(
                          way.id === "azure"
                            ? [392, 493.88, 659.25]
                            : way.id === "amber"
                              ? [440, 554.37, 659.25]
                              : [329.63, 415.3, 493.88],
                          soundEnabledRef.current
                        );
                      }}
                      className={`intro-way-card inline-flex min-h-[40px] flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 rounded-xl border px-2 py-2 text-[10px] sm:text-xs font-semibold backdrop-blur-md cursor-pointer ${
                        active
                          ? `${way.activeClass} is-active`
                          : "border-white/15 bg-[#080B12]/65 text-slate-300 hover:border-white/35 hover:text-white"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{way.label}</span>
                    </button>
                  );
                })}
              </div>
              <p
                key={activeWay.id}
                className="intro-tagline-swap min-h-[20px] text-xs sm:text-sm text-slate-200/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
              >
                {activeWay.tagline}
              </p>
            </div>

            {/* Primary CTA */}
            <div className="intro-cta-wrap mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleEnterGame}
                className={`intro-cta-btn inline-flex min-h-[50px] items-center gap-2 rounded-xl px-7 sm:px-9 text-sm sm:text-base font-bold tracking-wide whitespace-nowrap shrink-0 cursor-pointer ${activeWay.ctaClass}`}
              >
                <span className="relative z-10">Entrer dans le sanctuaire</span>
                <ChevronRight className="intro-cta-arrow relative z-10 h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Sleek Bottom Timeline Dock */}
      <div className="intro-dock-bottom absolute inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-2xl flex-col gap-2.5 px-4 pb-[max(14px,env(safe-area-inset-bottom))] sm:px-6">
        <div className="h-0.5 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="intro-progress-fill relative h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-300 to-sky-300 transition-[width] duration-100 ease-linear"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          {/* Act chapter buttons */}
          <div className="flex items-center gap-1 rounded-full border border-white/12 bg-[#080B12]/72 p-1 backdrop-blur-md">
            {(
              [
                { id: "seal", label: "Sceau" },
                { id: "triad", label: "Voies" },
                { id: "title", label: "Titre" },
              ] as const
            ).map((item, idx) => {
              const active = phase === item.id || (item.id === "title" && phase === "exiting");
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleJumpPhase(item.id)}
                  className={`min-h-[30px] rounded-full px-3 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "bg-amber-400/22 text-amber-200 border border-amber-300/45"
                      : "text-slate-300 hover:text-white border border-transparent"
                  }`}
                >
                  {idx + 1}. {item.label}
                </button>
              );
            })}
          </div>

          {/* Minimal playback controls */}
          <div className="flex items-center gap-1.5">
            {!showTitle && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Reprendre" : "Mettre en pause"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#080B12]/72 text-slate-200 backdrop-blur-md transition-colors hover:border-amber-300/55 hover:text-white cursor-pointer shrink-0"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleJumpPhase("seal")}
              aria-label="Rejouer l'introduction"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#080B12]/72 px-3 text-[11px] font-semibold text-slate-200 backdrop-blur-md transition-colors hover:border-amber-300/55 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Rejouer</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
