import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { SummonPoolId } from '@/src/lib/game';

export type ShrineChakraCanvasHandle = {
  burst: (intensity?: number) => void;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  phase: number;
  color: string;
  kind: 'mote' | 'spark' | 'shard';
};

type ShockRing = {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
};

const POOL_PALETTES: Record<
  SummonPoolId,
  { core: string[]; ring: string; drift: 'rise' | 'swirl' | 'arc' }
> = {
  leaf: {
    core: ['#ffe09a', '#ff9d42', '#ff5740', '#ffd06b'],
    ring: '#ffb35c',
    drift: 'rise',
  },
  sand: {
    core: ['#b8ffdf', '#4fe3a9', '#e2fff2', '#82f5c5'],
    ring: '#5ee8b5',
    drift: 'swirl',
  },
  shadow: {
    core: ['#d2f3ff', '#45b7f7', '#a6b8ff', '#7ce0ff'],
    ring: '#57c2ff',
    drift: 'arc',
  },
  legend: {
    core: ['#fff3c4', '#f5b642', '#fb7185', '#fde68a'],
    ring: '#f2cf83',
    drift: 'rise',
  },
};

export const ShrineChakraCanvas = forwardRef<
  ShrineChakraCanvasHandle,
  { pool: SummonPoolId; hovered: boolean }
>(function ShrineChakraCanvas({ pool, hovered }, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoveredRef = useRef(hovered);
  const particlesRef = useRef<Particle[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const sizeRef = useRef({ w: 320, h: 560 });
  hoveredRef.current = hovered;

  useImperativeHandle(
    ref,
    () => ({
      burst: (intensity = 1) => {
        const pal = POOL_PALETTES[pool];
        const { w, h } = sizeRef.current;
        const cx = w * 0.5;
        const cy = h * 0.44;
        const count = Math.round(18 * intensity);
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
          const speed = (65 + Math.random() * 145) * Math.min(1.5, intensity * 0.85);
          particlesRef.current.push({
            x: cx + (Math.random() - 0.5) * 18,
            y: cy + (Math.random() - 0.5) * 18,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 20,
            size: 1.8 + Math.random() * 3.0,
            life: 0,
            maxLife: 0.48 + Math.random() * 0.38,
            phase: Math.random() * Math.PI * 2,
            color: pal.core[Math.floor(Math.random() * pal.core.length)]!,
            kind: i % 3 === 0 ? 'shard' : 'spark',
          });
        }
        ringsRef.current.push({
          x: cx,
          y: cy,
          r: 10,
          maxR: Math.max(w, h) * 0.48 * Math.min(1.3, 0.8 + intensity * 0.25),
          alpha: 0.72,
          color: pal.ring,
        });
      },
    }),
    [pool]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pal = POOL_PALETTES[pool];
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(120, Math.round(rect.width));
      const h = Math.max(200, Math.round(rect.height));
      sizeRef.current = { w, h };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const spawnAmbient = (randomY: boolean): Particle => {
      const { w, h } = sizeRef.current;
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : h + 10 + Math.random() * 18,
        vx: (Math.random() - 0.5) * (pal.drift === 'swirl' ? 30 : 14),
        vy: -(22 + Math.random() * (pal.drift === 'arc' ? 46 : 34)),
        size: 1.5 + Math.random() * 2.8,
        life: randomY ? Math.random() * 2.5 : 0,
        maxLife: 2.8 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
        color: pal.core[Math.floor(Math.random() * pal.core.length)]!,
        kind: pal.drift === 'arc' && Math.random() < 0.35 ? 'shard' : 'mote',
      };
    };

    const ambientCount = window.innerWidth < 768 ? 16 : 26;
    particlesRef.current = Array.from({ length: ambientCount }, () => spawnAmbient(true));

    let rafId = 0;
    let last = performance.now();
    let hidden = document.hidden;

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) last = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const frame = (now: number) => {
      const isCalm = document.documentElement.dataset.fx === 'calm';
      if (!hidden && !isCalm) {
        const dt = Math.min(0.05, Math.max(0.008, (now - last) / 1000));
        last = now;
        const { w, h } = sizeRef.current;
        const boost = hoveredRef.current ? 1.65 : 1;

        ctx.clearRect(0, 0, w, h);

        // Keep ambient pool lively (extra density when hovering)
        const targetAmbient = hoveredRef.current ? ambientCount + 10 : ambientCount;
        if (particlesRef.current.length < targetAmbient) {
          particlesRef.current.push(spawnAmbient(false));
        }

        // Shockwave rings
        const nextRings: ShockRing[] = [];
        for (const ring of ringsRef.current) {
          ring.r += dt * (ring.maxR * 2.1);
          ring.alpha = Math.max(0, 0.72 * (1 - ring.r / ring.maxR));
          if (ring.alpha > 0.02) {
            ctx.save();
            ctx.globalAlpha = ring.alpha;
            ctx.strokeStyle = ring.color;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            nextRings.push(ring);
          }
        }
        ringsRef.current = nextRings;

        // Particles
        const nextParticles: Particle[] = [];
        for (const p of particlesRef.current) {
          p.life += dt;
          p.phase += dt * (pal.drift === 'swirl' ? 3.2 : 2.1);

          if (p.kind === 'mote') {
            const sway = pal.drift === 'swirl' ? 34 : pal.drift === 'arc' ? 18 : 12;
            p.x += (p.vx + Math.sin(p.phase) * sway) * dt * boost;
            p.y += p.vy * dt * boost;
          } else {
            p.vx *= 0.94;
            p.vy *= 0.94;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
          }

          const t = p.life / p.maxLife;
          if (t >= 1 || p.y < -28 || p.x < -30 || p.x > w + 30) {
            if (p.kind === 'mote' && nextParticles.length < targetAmbient) {
              nextParticles.push(spawnAmbient(false));
            }
            continue;
          }

          const fade =
            p.kind === 'mote'
              ? Math.sin(t * Math.PI) * (hoveredRef.current ? 0.85 : 0.56)
              : (1 - t) * 0.95;

          ctx.save();
          ctx.globalAlpha = fade;
          if (p.kind === 'shard') {
            ctx.translate(p.x, p.y);
            ctx.rotate(Math.atan2(p.vy, p.vx));
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size * 1.9, -p.size * 0.42, p.size * 3.8, p.size * 0.84);
          } else {
            const glowR = p.size * (hoveredRef.current ? 3.8 : 2.9);
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR);
            g.addColorStop(0, p.color);
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          nextParticles.push(p);
        }
        particlesRef.current = nextParticles;
      } else if (isCalm) {
        ctx.clearRect(0, 0, sizeRef.current.w, sizeRef.current.h);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [pool]);

  return (
    <canvas
      ref={canvasRef}
      className="shrine-chakra-canvas"
      aria-hidden="true"
    />
  );
});
