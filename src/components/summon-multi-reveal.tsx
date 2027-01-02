import { useEffect, useState } from 'react';
import { Gem, Sparkles, Users, X } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { ninjaPortraits } from './ninja-portrait';
import { MULTI_SUMMON_COST, ninjaCatalog, summonPools, type SummonPoolId } from '@/src/lib/game';
import type { MultiPullEntry } from '@/src/lib/game-actions';

export type MultiSummonPayload = {
  id: number;
  pool: SummonPoolId;
  pulled: MultiPullEntry[];
};

function isCalm(): boolean {
  if (typeof window === 'undefined') return false;
  if (document.documentElement.dataset.fx === 'calm') return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function SummonMultiReveal({
  payload,
  gems,
  busy,
  onClose,
  onViewCollection,
  onResummonTen,
}: {
  payload: MultiSummonPayload | null;
  gems: number;
  busy: boolean;
  onClose: () => void;
  onViewCollection: () => void;
  onResummonTen: (pool: SummonPoolId) => void;
}) {
  const [revealedCount, setRevealedCount] = useState(0);
  const [introFlash, setIntroFlash] = useState(false);

  const hasURPull = payload
    ? payload.pulled.some((p) => ninjaCatalog.find((n) => n.portrait === p.portrait)?.rarity === 'UR')
    : false;
  const hasSSRPull = payload
    ? payload.pulled.some((p) => ninjaCatalog.find((n) => n.portrait === p.portrait)?.rarity === 'SSR')
    : false;

  useEffect(() => {
    if (!payload) return;
    if (isCalm()) {
      setIntroFlash(false);
      setRevealedCount(payload.pulled.length);
      return;
    }
    setRevealedCount(0);
    setIntroFlash(hasURPull || hasSSRPull);
    const flashTimer = window.setTimeout(() => setIntroFlash(false), hasURPull ? 520 : 340);
    let count = 0;
    const stepMs = hasURPull ? 105 : 85;
    const interval = window.setInterval(() => {
      count++;
      setRevealedCount(count);
      if (count >= payload.pulled.length) window.clearInterval(interval);
    }, stepMs);
    return () => {
      window.clearTimeout(flashTimer);
      window.clearInterval(interval);
    };
  }, [payload?.id, hasURPull, hasSSRPull]);

  useEffect(() => {
    if (!payload) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ' && revealedCount < payload.pulled.length) {
        e.preventDefault();
        setIntroFlash(false);
        setRevealedCount(payload.pulled.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [payload, onClose, revealedCount]);

  if (!payload) return null;

  const poolInfo = summonPools.find((p) => p.id === payload.pool);
  const allRevealed = revealedCount >= payload.pulled.length;
  const newCount = payload.pulled.filter((p) => p.isNew).length;
  const awakeCount = payload.pulled.length - newCount;
  const urNames = payload.pulled
    .map((p) => ninjaCatalog.find((n) => n.portrait === p.portrait))
    .filter((n): n is NonNullable<typeof n> => Boolean(n && n.rarity === 'UR'))
    .map((n) => n.name);
  const ssrCount = payload.pulled.filter(
    (p) => ninjaCatalog.find((n) => n.portrait === p.portrait)?.rarity === 'SSR'
  ).length;
  const hasUR = hasURPull;
  const hasSSR = hasSSRPull;
  const canRepeat = gems >= MULTI_SUMMON_COST && !busy;

  const skipAll = () => {
    setIntroFlash(false);
    setRevealedCount(payload.pulled.length);
  };

  return (
    <div
      className={`multi-summon-overlay ${hasUR ? 'has-ur' : hasSSR ? 'has-ssr' : ''} ${introFlash ? 'is-flashing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Résultats du tirage ×10"
      onClick={!allRevealed ? skipAll : undefined}
    >
      <div className="ms-backdrop-glow" aria-hidden="true" />
      {introFlash && (
        <div className={`ms-intro-flash ${hasUR ? 'is-ur' : 'is-ssr'}`} aria-hidden="true">
          <span>{hasUR ? '極 · UR MYTHIQUE !' : 'SSR DORÉ !'}</span>
        </div>
      )}
      {hasUR && (
        <>
          <div className="sr-ur-pillars" aria-hidden="true" />
          <div className="sr-ur-kanji-bg" aria-hidden="true">極</div>
          <div className="sr-ur-flash-beam" aria-hidden="true" />
        </>
      )}
      {!allRevealed ? (
        <button
          type="button"
          className="sr-skip-btn"
          aria-label="Passer toute la révélation"
          onClick={(e) => {
            e.stopPropagation();
            skipAll();
          }}
        >
          Passer tout
        </button>
      ) : (
        <button
          type="button"
          className="sr-close-btn"
          aria-label="Fermer la grille de révélation"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      )}

      <div className="ms-shell">
        <header className="ms-header">
          <span className="sr-eyebrow">{poolInfo?.name ?? 'Sanctuaire sacré'} · Tirage ×10</span>
          <h2 className={hasUR ? 'ms-ur-title' : undefined}>
            {hasUR ? '★ Éclat Mythique UR ! ★' : hasSSR ? 'Invocation Dorée !' : 'Liens scellés'}
          </h2>
          <p>
            <strong>{newCount}</strong> nouveau{newCount > 1 ? 'x' : ''} ·{' '}
            <strong>{awakeCount}</strong> éveil{awakeCount > 1 ? 's' : ''}
            {ssrCount > 0 ? ` · ${ssrCount} SSR` : ''}
            {urNames.length > 0 ? ` · UR : ${Array.from(new Set(urNames)).join(', ')}` : ''}
            {!allRevealed ? ' · Touchez pour accélérer' : ''}
          </p>
        </header>

        <div className="ms-grid">
          {payload.pulled.map((entry, idx) => {
            const tpl = ninjaCatalog.find((n) => n.portrait === entry.portrait);
            const rarity = tpl?.rarity ?? 'SR';
            const visible = idx < revealedCount;
            return (
              <div
                key={`${payload.id}-${idx}`}
                className={`ms-card rarity-${rarity.toLowerCase()} ${visible ? 'is-revealed' : ''}`}
              >
                <div className="ms-card-inner">
                  <div className="ms-card-face ms-card-back" aria-hidden="true">
                    <span>印</span>
                  </div>
                  <div className="ms-card-face ms-card-front">
                    <img
                      src={ninjaPortraits[entry.portrait]}
                      alt={tpl?.name ?? 'Shinobi'}
                      loading="eager"
                    />
                    <span className={`ms-rarity-badge rarity-${rarity.toLowerCase()}`}>
                      {rarity}
                    </span>
                    {entry.isPity ? (
                      <em className="ms-status is-pity">Pitié</em>
                    ) : entry.isNew ? (
                      <em className="ms-status is-new">Nouveau</em>
                    ) : (
                      <em className="ms-status is-awake">Éveil {entry.newGrade ?? ''}</em>
                    )}
                    <strong>{tpl?.name ?? 'Shinobi'}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <footer className="ms-actions">
          {!allRevealed ? (
            <Button className="btn-luminous is-gold" onClick={skipAll}>
              <Sparkles size={15} />
              Passer tout ({revealedCount}/{payload.pulled.length})
            </Button>
          ) : (
            <>
              {canRepeat && (
                <Button onClick={() => onResummonTen(payload.pool)}>
                  <Sparkles size={15} />
                  Relancer ×10 · {MULTI_SUMMON_COST.toLocaleString('fr-FR')} <Gem size={14} />
                </Button>
              )}
              <Button variant={canRepeat ? 'secondary' : 'default'} onClick={onViewCollection}>
                <Users size={15} />
                Voir mes ninjas
              </Button>
              <Button variant="outline" onClick={onClose}>
                Continuer
              </Button>
            </>
          )}
        </footer>
      </div>
    </div>
  );
}
