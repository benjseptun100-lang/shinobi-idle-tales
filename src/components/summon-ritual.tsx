import { useEffect, useMemo, useState } from 'react';
import { Gem, Sparkles, Users, X } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { NinjaPortrait } from './ninja-portrait';
import { summonPools, type Ninja, type SummonPoolId } from '@/src/lib/game';

export type SummonRitualPayload = {
  id: number;
  ninja: Ninja;
  pool: SummonPoolId;
  isAwakening: boolean;
  isPity: boolean;
  newGrade?: number;
};

type Phase = 'seal' | 'burst' | 'reveal';

const POOL_KANJI: Record<SummonPoolId, string> = {
  leaf: '炎',
  sand: '風',
  shadow: '雷',
};

const CONFETTI_COUNT = 28;

function shouldReduceMotion(): boolean {
  if (typeof window === 'undefined') return false;
  if (document.documentElement.dataset.fx === 'calm') return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function SummonRitual({
  payload,
  gems,
  busy,
  onClose,
  onViewCollection,
  onResummon,
}: {
  payload: SummonRitualPayload | null;
  gems: number;
  busy: boolean;
  onClose: () => void;
  onViewCollection: () => void;
  onResummon: (pool: SummonPoolId) => void;
}) {
  const [phase, setPhase] = useState<Phase>('seal');

  const confetti = useMemo(() => {
    if (!payload) return [];
    // Deterministic radial scatter per invocation for silky GPU-only compositor motion
    return Array.from({ length: CONFETTI_COUNT }, (_, i) => {
      const angle = (i / CONFETTI_COUNT) * Math.PI * 2 + ((i * 37) % 13) * 0.04;
      const dist = 120 + ((i * 53) % 190);
      const tx = Math.round(Math.cos(angle) * dist);
      const ty = Math.round(Math.sin(angle) * dist);
      const rot = ((i * 97) % 360) - 180;
      const delay = (i % 7) * 28;
      const size = 6 + (i % 4) * 3;
      const kind = i % 3 === 0 ? 'gold' : i % 3 === 1 ? 'rarity' : 'ember';
      return { i, tx, ty, rot, delay, size, kind };
    });
  }, [payload?.id]);

  useEffect(() => {
    if (!payload) return;
    if (shouldReduceMotion()) {
      setPhase('reveal');
      return;
    }
    setPhase('seal');
    const t1 = window.setTimeout(() => setPhase('burst'), 760);
    const t2 = window.setTimeout(() => setPhase('reveal'), 1380);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [payload?.id]);

  useEffect(() => {
    if (!payload) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [payload, onClose]);

  if (!payload) return null;

  const { ninja, pool, isAwakening, isPity, newGrade } = payload;
  const poolInfo = summonPools.find((p) => p.id === pool);
  const rarityClass = ninja.rarity.toLowerCase();
  const canResummon = gems >= 150 && !busy;

  const advancePhase = () => {
    if (phase === 'seal') setPhase('burst');
    else if (phase === 'burst') setPhase('reveal');
  };

  return (
    <div
      className={`summon-ritual-overlay phase-${phase} rarity-${rarityClass}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Invocation de ${ninja.name}`}
      onClick={phase !== 'reveal' ? advancePhase : undefined}
    >
      <div className="sr-backdrop-glow" aria-hidden="true" />
      <div className="sr-scanlines" aria-hidden="true" />

      {phase === 'reveal' && (
        <button
          type="button"
          className="sr-close-btn"
          aria-label="Fermer la révélation"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      )}

      {/* Phase 1 & 2: Sacred Summoning Seal + Unrolling Scroll */}
      {(phase === 'seal' || phase === 'burst') && (
        <div className="sr-stage">
          <div className="sr-seal-ring outer" aria-hidden="true" />
          <div className="sr-seal-ring inner" aria-hidden="true" />
          <div className="sr-scroll-core">
            <span className="sr-scroll-cap left" aria-hidden="true" />
            <div className="sr-scroll-sheet">
              <em className="sr-seal-kanji">{POOL_KANJI[pool]}</em>
              <small>{poolInfo?.name ?? 'Sanctuaire sacré'}</small>
            </div>
            <span className="sr-scroll-cap right" aria-hidden="true" />
          </div>
          <p className="sr-tap-hint">
            {phase === 'seal' ? 'Le sceau s’éveille… touchez pour briser' : 'Rupture du sceau !'}
          </p>
        </div>
      )}

      {/* Phase 2 & 3: Shatter Flash & Gold Confetti */}
      {(phase === 'burst' || phase === 'reveal') && (
        <>
          <div className="sr-shatter-flash" aria-hidden="true" />
          <div className="sr-confetti-field" aria-hidden="true">
            {confetti.map((c) => (
              <i
                key={c.i}
                className={`sr-confetti kind-${c.kind}`}
                style={
                  {
                    '--tx': `${c.tx}px`,
                    '--ty': `${c.ty}px`,
                    '--rot': `${c.rot}deg`,
                    '--delay': `${c.delay}ms`,
                    width: `${c.size}px`,
                    height: `${Math.max(4, Math.round(c.size * 0.55))}px`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </>
      )}

      {/* Phase 3: Full-Frame Parchment Reveal */}
      {phase === 'reveal' && (
        <div className="sr-reveal-card" data-rarity={ninja.rarity}>
          <div className="sr-reveal-banner">
            <span className={`sr-rarity-seal rarity-${rarityClass}`}>{ninja.rarity}</span>
            {isPity && <span className="sr-tag-gold">Pitié du destin</span>}
            {isAwakening && (
              <span className="sr-tag-awakening">
                Éveil d’âme · Palier {newGrade ?? ninja.grade ?? 1}
              </span>
            )}
          </div>

          <div className="sr-portrait-halo">
            <div className="sr-portrait-rays" aria-hidden="true" />
            <NinjaPortrait ninja={ninja} className="sr-hero-portrait" />
          </div>

          <div className="sr-reveal-meta">
            <span className="sr-eyebrow">
              {isAwakening ? 'Lien renforcé (+8 % puissance)' : 'Nouveau shinobi invoqué'}
            </span>
            <h2>{ninja.name}</h2>
            <p>
              {ninja.role} · {ninja.element} · Puissance{' '}
              <strong>{ninja.power.toLocaleString('fr-FR')}</strong>
            </p>
          </div>

          <div className="sr-reveal-actions">
            {canResummon && (
              <Button onClick={() => onResummon(pool)}>
                <Sparkles size={16} />
                Réinvoquer · 150 <Gem size={14} />
              </Button>
            )}
            <Button variant={canResummon ? 'secondary' : 'default'} onClick={onViewCollection}>
              <Users size={16} />
              Voir mes ninjas
            </Button>
            <Button variant="outline" onClick={onClose}>
              Continuer
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
