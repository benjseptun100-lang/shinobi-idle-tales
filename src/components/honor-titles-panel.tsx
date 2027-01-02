import { Award, Check, Lock } from 'lucide-react';
import {
  HONOR_TITLES,
  isHonorTitleUnlocked,
  type HonorTitleCtx,
} from '@/src/lib/honor-titles';

export function HonorTitlesPanel({
  ctx,
  equippedId,
  onEquip,
  onSound,
  compact = false,
}: {
  ctx: HonorTitleCtx;
  equippedId: string;
  onEquip: (id: string) => void;
  onSound: (kind: 'upgrade' | 'ui') => void;
  compact?: boolean;
}) {
  const unlockedCount = HONOR_TITLES.filter((t) => isHonorTitleUnlocked(t, ctx)).length;

  return (
    <section
      className={`honor-titles-panel ${compact ? 'is-compact' : ''}`}
      aria-label="Titres honorifiques"
    >
      <div className="ht-head">
        <div>
          <span className="ht-kicker">
            <Award size={13} />
            Distinctions du clan
          </span>
          <h3>Titres honorifiques</h3>
        </div>
        <span className="ht-count">
          {unlockedCount}/{HONOR_TITLES.length} débloqués
        </span>
      </div>

      <div className="ht-grid">
        {HONOR_TITLES.map((title) => {
          const { current, target } = title.progress(ctx);
          const unlocked = current >= target;
          const active = equippedId === title.id;
          const pct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));

          return (
            <button
              key={title.id}
              type="button"
              className={`ht-card tone-${title.tone} ${active ? 'is-active' : ''} ${unlocked ? 'is-unlocked' : 'is-locked'}`}
              disabled={!unlocked}
              aria-pressed={active}
              onClick={() => {
                if (!unlocked) return;
                onEquip(title.id);
                onSound(active ? 'ui' : 'upgrade');
              }}
            >
              <span className="ht-kanji" aria-hidden="true">
                {title.kanji}
              </span>
              <span className="ht-meta">
                <strong>{title.label}</strong>
                <small>{unlocked ? (active ? 'Équipé sur le profil' : title.condition) : `${title.condition} (${Math.min(current, target)}/${target})`}</small>
                {!unlocked && (
                  <span className="ht-progress" aria-hidden="true">
                    <i style={{ width: `${pct}%` }} />
                  </span>
                )}
              </span>
              <span className="ht-badge" aria-hidden="true">
                {active ? <Check size={13} /> : unlocked ? 'Porter' : <Lock size={12} />}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
