import { useState } from 'react';
import { ChevronDown, ChevronUp, Gift, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/src/components/ui/button';

export type ReadyRewardItem = {
  id: string;
  label: string;
  detail: string;
  tone: 'gold' | 'chakra' | 'green' | 'epic';
  actionLabel: string;
  canAutoClaim?: boolean;
  onAction: () => void | Promise<void>;
};

export function ReadyRewardsBar({
  items,
  busy,
  onClaimAll,
}: {
  items: ReadyRewardItem[];
  busy: boolean;
  onClaimAll: () => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  const autoClaimCount = items.filter((i) => i.canAutoClaim).length;
  if (items.length === 0) return null;

  return (
    <section
      className={`ready-rewards-bar ${open ? 'is-open' : ''} ${autoClaimCount > 0 ? 'has-claim-all' : ''}`}
      aria-label="Récompenses prêtes"
    >
      <div className="rr-summary">
        <button
          type="button"
          className="rr-toggle"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          <span className="rr-icon-wrap" aria-hidden="true">
            <Gift size={15} />
          </span>
          <span className="rr-text">
            <strong>
              {items.length} récompense{items.length > 1 ? 's' : ''} prête{items.length > 1 ? 's' : ''}
            </strong>
            <small>{items.map((i) => i.label).slice(0, 3).join(' · ')}{items.length > 3 ? '…' : ''}</small>
          </span>
          {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>

        {autoClaimCount > 0 && (
          <Button
            size="sm"
            className="rr-claim-all btn-luminous is-gold"
            disabled={busy}
            onClick={() => void onClaimAll()}
          >
            <Sparkles size={13} />
            Tout récupérer ({autoClaimCount})
          </Button>
        )}
      </div>

      {open && (
        <div className="rr-list">
          {items.map((item) => (
            <div key={item.id} className={`rr-item tone-${item.tone}`}>
              <div className="rr-item-info">
                <strong>{item.label}</strong>
                <small>{item.detail}</small>
              </div>
              <Button
                size="sm"
                variant={item.canAutoClaim ? 'default' : 'outline'}
                disabled={busy}
                onClick={() => void item.onAction()}
              >
                {item.actionLabel}
                {!item.canAutoClaim && <ArrowRight size={12} />}
              </Button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
