import { useEffect, type ReactNode } from 'react';
import { Sparkles, X } from 'lucide-react';
import { Button } from '@/src/components/ui/button';

export type ScrollRewardLine = {
  label: string;
  value: string;
  tone?: 'gold' | 'chakra' | 'crimson' | 'success';
};

export type ScrollRevealPayload = {
  id: number;
  kanji: string;
  eyebrow: string;
  title: string;
  description: string;
  accent?: 'gold' | 'chakra' | 'crimson' | 'epic';
  rewards: ScrollRewardLine[];
  actionLabel?: string;
};

/**
 * Interactive Japanese unrolling scroll overlay for rare scrolls,
 * expedition claims, alchemy crafting, and idle loot revelations.
 */
export function ScrollRevealModal({
  payload,
  onClose,
}: {
  payload: ScrollRevealPayload | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!payload) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [payload, onClose]);

  if (!payload) return null;
  const accent = payload.accent ?? 'gold';

  return (
    <div
      className="scroll-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={payload.title}
      onClick={onClose}
    >
      <div
        key={payload.id}
        className={`scroll-artifact scroll-accent-${accent}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top lacquered wooden roller */}
        <div className="scroll-roller scroll-roller-top" aria-hidden="true">
          <span className="scroll-cap" />
          <span className="scroll-rod" />
          <span className="scroll-cap" />
        </div>

        {/* Unrolling silk & parchment sheet */}
        <div className="scroll-sheet">
          <div className="scroll-ribbon-seal" aria-hidden="true">
            <span>{payload.kanji}</span>
          </div>

          <button
            type="button"
            className="scroll-close-btn"
            onClick={onClose}
            aria-label="Fermer le parchemin"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="scroll-sheet-inner">
            <span className="scroll-eyebrow">{payload.eyebrow}</span>
            <h2 className="scroll-title">{payload.title}</h2>
            <p className="scroll-desc">{payload.description}</p>

            {payload.rewards.length > 0 && (
              <div className="scroll-rewards-grid">
                {payload.rewards.map((r, i) => (
                  <div
                    key={`${r.label}-${i}`}
                    className={`scroll-reward-tile tone-${r.tone ?? 'gold'}`}
                    style={{ animationDelay: `${260 + i * 70}ms` }}
                  >
                    <small>{r.label}</small>
                    <strong>{r.value}</strong>
                  </div>
                ))}
              </div>
            )}

            <Button className="scroll-cta" onClick={onClose}>
              <Sparkles className="w-4 h-4" />
              {payload.actionLabel ?? 'Refermer le parchemin'}
            </Button>
          </div>
        </div>

        {/* Bottom lacquered wooden roller */}
        <div className="scroll-roller scroll-roller-bottom" aria-hidden="true">
          <span className="scroll-cap" />
          <span className="scroll-rod" />
          <span className="scroll-cap" />
        </div>
      </div>
    </div>
  );
}

/**
 * Reusable inline unrolling scroll wrapper for combat briefings,
 * tactical victories, and collapsible dossier reveals.
 */
export function ScrollFrame({
  children,
  accent = 'gold',
  className = '',
  kanji,
}: {
  children: ReactNode;
  accent?: 'gold' | 'chakra' | 'crimson' | 'epic';
  className?: string;
  kanji?: string;
}) {
  return (
    <div className={`scroll-frame scroll-accent-${accent} ${className}`}>
      <div className="scroll-frame-rod top" aria-hidden="true">
        <span className="cap" />
        <span className="bar" />
        {kanji ? <em className="rod-stamp">{kanji}</em> : null}
        <span className="cap" />
      </div>
      <div className="scroll-frame-body">{children}</div>
      <div className="scroll-frame-rod bottom" aria-hidden="true">
        <span className="cap" />
        <span className="bar" />
        <span className="cap" />
      </div>
    </div>
  );
}
