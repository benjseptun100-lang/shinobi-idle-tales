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

  useEffect(() => {
    if (!payload) return;
    if (isCalm()) {
      setRevealedCount(payload.pulled.length);
      return;
    }
    setRevealedCount(0);
    let count = 0;
    const interval = window.setInterval(() => {
      count++;
      setRevealedCount(count);
      if (count >= payload.pulled.length) window.clearInterval(interval);
    }, 110);
    return () => window.clearInterval(interval);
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

  const poolInfo = summonPools.find((p) => p.id === payload.pool);
  const allRevealed = revealedCount >= payload.pulled.length;
  const newCount = payload.pulled.filter((p) => p.isNew).length;
  const awakeCount = payload.pulled.length - newCount;
  const hasUR = payload.pulled.some(
    (p) => ninjaCatalog.find((n) => n.portrait === p.portrait)?.rarity === 'UR'
  );
  const hasSSR = payload.pulled.some(
    (p) => ninjaCatalog.find((n) => n.portrait === p.portrait)?.rarity === 'SSR'
  );
  const canRepeat = gems >= MULTI_SUMMON_COST && !busy;

  return (
    <div
      className={`multi-summon-overlay ${hasUR ? 'has-ur' : hasSSR ? 'has-ssr' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Résultats du tirage ×10"
      onClick={!allRevealed ? () => setRevealedCount(payload.pulled.length) : undefined}
    >
      <div className="ms-backdrop-glow" aria-hidden="true" />
      <button
        type="button"
        className="sr-close-btn"
        aria-label="Fermer la grille de révélation"
        onClick={onClose}
      >
        <X size={20} />
      </button>

      <div className="ms-shell">
        <header className="ms-header">
          <span className="sr-eyebrow">{poolInfo?.name ?? 'Sanctuaire sacré'} · Tirage ×10</span>
          <h2>
            {hasUR ? 'Éclat Mythique !' : hasSSR ? 'Invocation Dorée !' : 'Liens scellés'}
          </h2>
          <p>
            <strong>{newCount}</strong> nouveau{newCount > 1 ? 'x' : ''} ·{' '}
            <strong>{awakeCount}</strong> éveil{awakeCount > 1 ? 's' : ''} d’âme
            {!allRevealed ? ' · Touchez pour tout révéler' : ''}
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
            <Button onClick={() => setRevealedCount(payload.pulled.length)}>
              <Sparkles size={15} />
              Tout révéler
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
