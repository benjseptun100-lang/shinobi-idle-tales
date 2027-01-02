import { ArrowRight, Sparkles, TrendingUp, X } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import type { NextBestUpgrade } from '@/src/lib/next-best-upgrade';

export function SmartUpgradeBanner({
  suggestion,
  busy,
  onExecute,
  onDismiss,
}: {
  suggestion: NextBestUpgrade;
  busy: boolean;
  onExecute: (suggestion: NextBestUpgrade) => void | Promise<void>;
  onDismiss: () => void;
}) {
  return (
    <div
      className={`smart-upgrade-banner ${suggestion.affordable ? 'is-ready' : 'is-goal'}`}
      role="region"
      aria-label="Prochaine amélioration conseillée"
    >
      <span className="sub-icon" aria-hidden="true">
        {suggestion.affordable ? <Sparkles size={14} /> : <TrendingUp size={14} />}
      </span>
      <div className="sub-text">
        <strong>{suggestion.label}</strong>
        <small>
          {suggestion.detail} · <em>{suggestion.roiTag}</em>
        </small>
      </div>
      <div className="sub-actions">
        <Button
          size="sm"
          variant={suggestion.affordable ? 'default' : 'outline'}
          disabled={busy}
          onClick={() => void onExecute(suggestion)}
        >
          {suggestion.actionLabel}
          <ArrowRight size={12} />
        </Button>
        <button
          type="button"
          className="sub-dismiss"
          aria-label="Masquer la suggestion"
          onClick={onDismiss}
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}
