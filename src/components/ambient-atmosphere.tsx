import { useEffect, useRef } from 'react';
import type { ChakraThemePalette } from './chakra-particle-canvas';

export type SeasonAtmosphereId = 'auto' | 'sakura' | 'lanterns' | 'snow' | 'embers';

export const SEASON_ATMOSPHERE_OPTIONS: Array<{
  id: SeasonAtmosphereId;
  label: string;
  kanji: string;
}> = [
  { id: 'auto', label: 'Thème', kanji: '自' },
  { id: 'sakura', label: 'Cerisiers', kanji: '桜' },
  { id: 'lanterns', label: 'Lanternes', kanji: '灯' },
  { id: 'snow', label: 'Neige', kanji: '雪' },
  { id: 'embers', label: 'Braises', kanji: '炎' },
];

type Mote = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  kind: 'petal' | 'ember' | 'lantern' | 'snow';
  color: string;
  rot: number;
  vrot: number;
};

const PALETTES: Record<ChakraThemePalette, { embers: string[]; petals: string[] }> = {
  gold: {
    embers: ['#ffd98a', '#f5b841', '#ff9b42'],
    petals: ['#f7c6cf', '#ffe1c6', '#e8a9b8'],
  },
  azure: {
    embers: ['#9ee8ff', '#3bb4ff', '#c4f1ff'],
    petals: ['#bfe8ff', '#dce9ff', '#9cd4f5'],
  },
  crimson: {
    embers: ['#ff9c6e', '#ff5945', '#ffd29e'],
    petals: ['#ffb7c5', '#ff96a6', '#ffd6c9'],
  },
  jade: {
    embers: ['#b2ffdc', '#3fd69f', '#fff0a8'],
    petals: ['#ffd1dc', '#d5ffe9', '#ffe8f0'],
  },
};

export function AmbientAtmosphere({
  enabled,
  theme = 'gold',
  season = 'auto',
}: {
  enabled: boolean;
  theme?: ChakraThemePalette;
  season?: SeasonAtmosphereId;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<ChakraThemePalette>(theme);
  const seasonRef = useRef<SeasonAtmosphereId>(season);
  themeRef.current = theme;
  seasonRef.current = season;

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const count = w < 768 ? 18 : 30;
    const makeMote = (randomY: boolean): Mote => {
      const pal = PALETTES[themeRef.current];
      const mode = seasonRef.current;

      let kind: Mote['kind'];
      if (mode === 'sakura') kind = 'petal';
      else if (mode === 'lanterns') kind = Math.random() < 0.72 ? 'lantern' : 'ember';
      else if (mode === 'snow') kind = 'snow';
      else if (mode === 'embers') kind = 'ember';
      else kind = Math.random() < 0.56 ? 'ember' : 'petal';

      const color =
        kind === 'petal'
          ? mode === 'sakura'
            ? ['#ffc8d7', '#ff9fb8', '#ffe6ee'][Math.floor(Math.random() * 3)]!
            : pal.petals[Math.floor(Math.random() * pal.petals.length)]!
          : kind === 'lantern'
            ? ['#ffd37c', '#ffaa47', '#ffe6a8'][Math.floor(Math.random() * 3)]!
            : kind === 'snow'
              ? ['#f2f8ff', '#dbeeff', '#ffffff'][Math.floor(Math.random() * 3)]!
              : mode === 'embers'
                ? ['#ff9852', '#ff5b36', '#ffd27a'][Math.floor(Math.random() * 3)]!
                : pal.embers[Math.floor(Math.random() * pal.embers.length)]!;

      const rising = kind === 'ember' || kind === 'lantern';
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : rising ? h + 22 : -22,
        vx: (Math.random() - 0.5) * (kind === 'petal' ? 24 : kind === 'snow' ? 14 : 10),
        vy:
          kind === 'lantern'
            ? -(12 + Math.random() * 14)
            : kind === 'ember'
              ? -(16 + Math.random() * 26)
              : kind === 'snow'
                ? 14 + Math.random() * 20
                : 18 + Math.random() * 22,
        size:
          kind === 'lantern'
            ? 5.2 + Math.random() * 3.8
            : kind === 'snow'
              ? 1.8 + Math.random() * 2.8
              : kind === 'ember'
                ? 1.4 + Math.random() * 2.2
                : 3.4 + Math.random() * 4.0,
        alpha:
          kind === 'lantern'
            ? 0.42 + Math.random() * 0.28
            : kind === 'snow'
              ? 0.36 + Math.random() * 0.36
              : kind === 'ember'
                ? 0.24 + Math.random() * 0.34
                : 0.22 + Math.random() * 0.26,
        phase: Math.random() * Math.PI * 2,
        kind,
        color,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 1.4,
      };
    };

    const motes: Mote[] = Array.from({ length: count }, () => makeMote(true));
    let rafId = 0;
    let last = performance.now();
    let hidden = document.hidden;

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) last = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const frame = (now: number) => {
      if (!hidden) {
        const dt = Math.min(0.05, Math.max(0.008, (now - last) / 1000));
        last = now;
        ctx.clearRect(0, 0, w, h);

        for (let i = 0; i < motes.length; i++) {
          const m = motes[i]!;
          m.phase += dt * 1.3;
          const sway = m.kind === 'petal' ? 14 : m.kind === 'snow' ? 10 : 6;
          m.x += (m.vx + Math.sin(m.phase) * sway) * dt;
          m.y += m.vy * dt;
          m.rot += m.vrot * dt;

          if (m.y < -34 || m.y > h + 34 || m.x < -40 || m.x > w + 40) {
            motes[i] = makeMote(false);
            continue;
          }

          ctx.save();
          if (m.kind === 'lantern') {
            ctx.globalAlpha = m.alpha * (0.85 + Math.sin(m.phase * 1.8) * 0.15);
            const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.size * 3.1);
            g.addColorStop(0, m.color);
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.size * 3.1, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#fff3cf';
            ctx.beginPath();
            ctx.roundRect(m.x - m.size * 0.55, m.y - m.size * 0.72, m.size * 1.1, m.size * 1.45, 2.5);
            ctx.fill();
          } else if (m.kind === 'snow') {
            ctx.globalAlpha = m.alpha;
            ctx.fillStyle = m.color;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
            ctx.fill();
          } else if (m.kind === 'ember') {
            ctx.globalAlpha = m.alpha * (0.72 + Math.sin(m.phase * 2.1) * 0.28);
            const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.size * 3.4);
            g.addColorStop(0, m.color);
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.size * 3.4, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#fff9eb';
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.size * 0.65, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.translate(m.x, m.y);
            ctx.rotate(m.rot);
            ctx.globalAlpha = m.alpha;
            ctx.fillStyle = m.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, m.size, m.size * 0.46, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled, season]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="ambient-atmosphere-canvas"
      aria-hidden="true"
    />
  );
}
