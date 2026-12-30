import { useEffect, useRef } from "react";

export type IntroAccentTint = "crimson" | "azure" | "amber";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  swayPhase: number;
  opacity: number;
  kind: "petal" | "ember";
}

interface SakuraCanvasProps {
  active?: boolean;
  density?: number;
  accentTint?: IntroAccentTint;
}

const EMBER_COLORS: Record<IntroAccentTint, { core: string; mid: string; outer: string }> = {
  crimson: {
    core: "#FEF3C7",
    mid: "rgba(251, 191, 36, 0.72)",
    outer: "rgba(225, 29, 72, 0)",
  },
  azure: {
    core: "#E0F2FE",
    mid: "rgba(56, 189, 248, 0.78)",
    outer: "rgba(14, 165, 233, 0)",
  },
  amber: {
    core: "#FFFBEB",
    mid: "rgba(245, 158, 11, 0.8)",
    outer: "rgba(217, 119, 6, 0)",
  },
};

export function SakuraCanvas({
  active = true,
  density = 36,
  accentTint = "crimson",
}: SakuraCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tintRef = useRef<IntroAccentTint>(accentTint);

  useEffect(() => {
    tintRef.current = accentTint;
  }, [accentTint]);

  useEffect(() => {
    if (!active || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = 1;
    let height = 1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, canvas.offsetWidth);
      height = Math.max(1, canvas.offsetHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const particles: Particle[] = Array.from({ length: density }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: -0.26 - Math.random() * 0.52,
      vy: i % 3 === 0 ? -0.4 - Math.random() * 0.5 : 0.45 + Math.random() * 0.78,
      size: i % 3 === 0 ? 2 + Math.random() * 2.4 : 4.2 + Math.random() * 5,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.03,
      swayPhase: Math.random() * Math.PI * 2,
      opacity: 0.34 + Math.random() * 0.5,
      kind: i % 3 === 0 ? "ember" : "petal",
    }));

    let tick = 0;
    const render = () => {
      tick += 0.022;
      ctx.clearRect(0, 0, width, height);
      const emberPalette = EMBER_COLORS[tintRef.current];

      for (const p of particles) {
        const sway = Math.sin(tick + p.swayPhase) * (p.kind === "petal" ? 0.38 : 0.18);
        p.x += p.vx + sway;
        p.y += p.vy;
        p.rotation += p.vRot;

        if (p.kind === "petal") {
          if (p.y > height + 18) {
            p.y = -14;
            p.x = Math.random() * (width + 60);
          }
          if (p.x < -18) p.x = width + 14;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = p.opacity;
          const grad = ctx.createLinearGradient(-p.size, 0, p.size, 0);
          grad.addColorStop(0, "#E11D48");
          grad.addColorStop(0.55, "#FDA4AF");
          grad.addColorStop(1, "#FFE4E6");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(-p.size, 0);
          ctx.quadraticCurveTo(0, -p.size * 0.9, p.size, -p.size * 0.15);
          ctx.quadraticCurveTo(p.size * 0.65, 0, p.size, p.size * 0.15);
          ctx.quadraticCurveTo(0, p.size * 0.9, -p.size, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          if (p.y < -14) {
            p.y = height + 14;
            p.x = Math.random() * width;
          }
          if (p.x < -14) p.x = width + 14;

          const r = p.size * 3.4;
          ctx.save();
          ctx.globalAlpha = p.opacity * (0.68 + 0.32 * Math.sin(tick * 2.2 + p.swayPhase));
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          glow.addColorStop(0, emberPalette.core);
          glow.addColorStop(0.35, emberPalette.mid);
          glow.addColorStop(1, emberPalette.outer);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [active, density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
