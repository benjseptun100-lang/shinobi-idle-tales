import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { ImpactVariant } from './combat-effects';

export type ChakraFxMode = 'off' | 'sparks' | 'storm';
export type ChakraThemePalette = 'gold' | 'azure' | 'crimson' | 'jade';

export const CHAKRA_FX_META: Record<ChakraFxMode, { label: string; shortLabel: string }> = {
  off: { label: 'Désactivé', shortLabel: 'FX Off' },
  sparks: { label: 'Étincelles', shortLabel: 'Étincelles' },
  storm: { label: 'Tempête', shortLabel: 'Tempête' },
};

export function nextChakraFxMode(mode: ChakraFxMode): ChakraFxMode {
  if (mode === 'sparks') return 'storm';
  if (mode === 'storm') return 'off';
  return 'sparks';
}

export type ChakraParticleCanvasHandle = {
  spawnAtClient: (clientX: number, clientY: number, variant?: ImpactVariant, intensity?: number) => void;
  spawnAtPercent: (xPct: number, yPct: number, variant?: ImpactVariant, intensity?: number) => void;
  spawnTrail: (clientX: number, clientY: number) => void;
};

type Palette = [string, string, string];

const THEME_PALETTES: Record<ChakraThemePalette, Palette> = {
  gold: ['#ffe39e', '#f5b841', '#54c7ff'],
  azure: ['#a8f0ff', '#3bb4ff', '#6e7eff'],
  crimson: ['#ffd29e', '#ff5945', '#ff9b2e'],
  jade: ['#b9ffdf', '#3fd69f', '#60cfff'],
};

const VARIANT_PALETTES: Partial<Record<ImpactVariant, Palette>> = {
  Feu: ['#ffe19c', '#ff7b29', '#e6392e'],
  Foudre: ['#e8f8ff', '#5bd2ff', '#7c6eff'],
  Terre: ['#f2d699', '#c9934c', '#7b5b34'],
  Vent: ['#d9fff4', '#6ee7c6', '#38bdf8'],
  Taijutsu: ['#fff0c4', '#ff9f43', '#ff5e57'],
  ultimate: ['#e6fbff', '#45d4ff', '#ffe07a'],
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  drag: number;
  swirl: number;
  kind: 'spark' | 'ember' | 'ribbon';
  prevX: number;
  prevY: number;
};

type ShockRing = {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
};

const MAX_PARTICLES = 240;

export const ChakraParticleCanvas = forwardRef<
  ChakraParticleCanvasHandle,
  {
    mode: ChakraFxMode;
    theme?: ChakraThemePalette;
    className?: string;
  }
>(function ChakraParticleCanvas({ mode, theme = 'gold', className = '' }, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const sizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const modeRef = useRef<ChakraFxMode>(mode);
  const themeRef = useRef<ChakraThemePalette>(theme);
  const reducedMotionRef = useRef(false);

  modeRef.current = mode;
  themeRef.current = theme;

  const ensureLoop = () => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const step = (now: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) {
        rafRef.current = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;
      const { w, h } = sizeRef.current;

      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Shockwave rings
      const rings = ringsRef.current;
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i]!;
        r.life += dt;
        if (r.life >= r.maxLife) {
          rings.splice(i, 1);
          continue;
        }
        const t = r.life / r.maxLife;
        const ease = 1 - Math.pow(1 - t, 3);
        const radius = r.radius + (r.maxRadius - r.radius) * ease;
        const alpha = (1 - t) * 0.72;
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = r.lineWidth * (1 - t * 0.65);
        ctx.stroke();
      }

      // Chakra particles & ribbons
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]!;
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        p.prevX = p.x;
        p.prevY = p.y;

        if (p.swirl !== 0) {
          const ang = p.swirl * dt;
          const cos = Math.cos(ang);
          const sin = Math.sin(ang);
          const nvx = p.vx * cos - p.vy * sin;
          const nvy = p.vx * sin + p.vy * cos;
          p.vx = nvx;
          p.vy = nvy;
        }

        const damp = Math.pow(p.drag, dt * 60);
        p.vx *= damp;
        p.vy *= damp;
        if (p.kind === 'ember') p.vy -= 52 * dt; // Buoyant rising chakra glow

        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const progress = p.life / p.maxLife;
        const alpha = Math.max(0, 1 - progress * progress);

        if (p.kind === 'ribbon') {
          ctx.beginPath();
          ctx.moveTo(p.prevX, p.prevY);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = alpha * 0.85;
          ctx.lineWidth = p.size * (1 - progress * 0.5);
          ctx.lineCap = 'round';
          ctx.stroke();
        } else {
          const radius = Math.max(0.6, p.size * (1 - progress * 0.45));
          // Outer soft chakra halo
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = alpha * 0.24;
          ctx.fill();

          // Bright core
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.globalAlpha = alpha * 0.85;
          ctx.fill();
        }
      }

      ctx.restore();

      if (particlesRef.current.length > 0 || ringsRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const emitBurst = (x: number, y: number, variant?: ImpactVariant, intensity = 1) => {
    const activeMode = modeRef.current;
    if (activeMode === 'off') return;

    const palette =
      (variant && VARIANT_PALETTES[variant]) || THEME_PALETTES[themeRef.current];

    if (reducedMotionRef.current) {
      ringsRef.current.push({
        x,
        y,
        radius: 8,
        maxRadius: 46,
        life: 0,
        maxLife: 0.38,
        color: palette[0],
        lineWidth: 2,
      });
      ensureLoop();
      return;
    }

    const isStorm = activeMode === 'storm';
    const baseCount = isStorm ? 30 : 16;
    const count = Math.min(48, Math.round(baseCount * intensity));

    ringsRef.current.push({
      x,
      y,
      radius: 6,
      maxRadius: (isStorm ? 88 : 58) * intensity,
      life: 0,
      maxLife: isStorm ? 0.56 : 0.42,
      color: palette[0],
      lineWidth: isStorm ? 3.2 : 2.2,
    });

    if (isStorm) {
      ringsRef.current.push({
        x,
        y,
        radius: 4,
        maxRadius: 56 * intensity,
        life: 0,
        maxLife: 0.36,
        color: palette[2],
        lineWidth: 2,
      });
    }

    const list = particlesRef.current;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = (isStorm ? 120 + Math.random() * 210 : 85 + Math.random() * 145) * intensity;
      const isRibbon = isStorm && i % 3 === 0;
      const isEmber = !isRibbon && i % 2 === 0;
      const color = palette[i % palette.length]!;
      list.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: isRibbon ? 0.42 + Math.random() * 0.28 : 0.48 + Math.random() * 0.42,
        size: isRibbon ? 2.4 + Math.random() * 2.2 : isEmber ? 2.2 + Math.random() * 2.8 : 1.8 + Math.random() * 2,
        color,
        drag: isRibbon ? 0.91 : 0.935,
        swirl: isStorm ? (i % 2 === 0 ? 3.2 : -2.8) : 0,
        kind: isRibbon ? 'ribbon' : isEmber ? 'ember' : 'spark',
      });
    }

    if (list.length > MAX_PARTICLES) {
      list.splice(0, list.length - MAX_PARTICLES);
    }

    ensureLoop();
  };

  useImperativeHandle(ref, () => ({
    spawnAtClient(clientX, clientY, variant, intensity = 1) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      emitBurst(clientX - rect.left, clientY - rect.top, variant, intensity);
    },
    spawnAtPercent(xPct, yPct, variant, intensity = 1) {
      const { w, h } = sizeRef.current;
      if (w <= 0 || h <= 0) return;
      emitBurst((xPct / 100) * w, (yPct / 100) * h, variant, intensity);
    },
    spawnTrail(clientX, clientY) {
      if (modeRef.current !== 'storm' || reducedMotionRef.current) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const palette = THEME_PALETTES[themeRef.current];
      const list = particlesRef.current;
      for (let i = 0; i < 2; i++) {
        list.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: (Math.random() - 0.5) * 44,
          vy: (Math.random() - 0.5) * 44 - 16,
          life: 0,
          maxLife: 0.34 + Math.random() * 0.2,
          size: 1.8 + Math.random() * 1.8,
          color: palette[i % palette.length]!,
          drag: 0.94,
          swirl: 1.8,
          kind: 'ember',
        });
      }
      if (list.length > MAX_PARTICLES) {
        list.splice(0, list.length - MAX_PARTICLES);
      }
      ensureLoop();
    },
  }));

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = Boolean(mq?.matches);
    const onMq = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq?.addEventListener?.('change', onMq);

    const canvas = canvasRef.current;
    if (!canvas) {
      return () => {
        mq?.removeEventListener?.('change', onMq);
      };
    }

    const updateSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      sizeRef.current = { w: rect.width, h: rect.height };
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    return () => {
      mq?.removeEventListener?.('change', onMq);
      ro?.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (mode !== 'off') return;
    particlesRef.current = [];
    ringsRef.current = [];
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, sizeRef.current.w, sizeRef.current.h);
    }
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      className={`chakra-particle-canvas ${className}`}
      aria-hidden="true"
    />
  );
});
