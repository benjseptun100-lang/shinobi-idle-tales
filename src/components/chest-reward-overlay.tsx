import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/src/components/ui/button';

export type ChestRewardPayload = {
  id: number;
  title: string;
  labels: string[];
};

export function ChestRewardOverlay({
  payload,
  onClose,
}: {
  payload: ChestRewardPayload | null;
  onClose: () => void;
}) {
  const [phase, setPhase] = useState<'shaking' | 'open'>('shaking');

  useEffect(() => {
    if (!payload) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setPhase('open');
      return;
    }
    setPhase('shaking');
    const t = window.setTimeout(() => setPhase('open'), 480);
    return () => window.clearTimeout(t);
  }, [payload?.id]);

  if (!payload) return null;

  return (
    <div
      className={`chest-overlay phase-${phase}`}
      role="dialog"
      aria-modal="true"
      aria-label={payload.title}
      onClick={(e) => {
        if (e.target === e.currentTarget && phase === 'open') onClose();
      }}
    >
      <div className="chest-card">
        <div className="chest-stage" aria-hidden="true">
          <div className="chest-rays" />
          <div className="chest-sparks">
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                className="chest-spark"
                style={{ '--spark-i': i } as React.CSSProperties}
              />
            ))}
          </div>
          <div className="chest-box">
            <div className="chest-lid">
              <div className="chest-lid-band" />
            </div>
            <div className="chest-body">
              <div className="chest-lock">
                <span>宝</span>
              </div>
              <div className="chest-body-band" />
            </div>
          </div>
        </div>

        <div className="chest-copy">
          <span className="chest-eyebrow">
            <Sparkles size={12} />
            Récolte du Clan
          </span>
          <h3>{payload.title}</h3>
          {phase === 'open' && (
            <div className="chest-loot-list">
              {payload.labels.map((lbl, idx) => (
                <div
                  key={`${payload.id}-${idx}`}
                  className="chest-loot-chip"
                  style={{ animationDelay: `${idx * 70}ms` }}
                >
                  <span>✦</span>
                  {lbl}
                </div>
              ))}
            </div>
          )}
          <Button
            className="chest-close-btn"
            disabled={phase !== 'open'}
            onClick={onClose}
          >
            {phase === 'open' ? 'Continuer' : 'Ouverture…'}
          </Button>
        </div>
      </div>
    </div>
  );
}
