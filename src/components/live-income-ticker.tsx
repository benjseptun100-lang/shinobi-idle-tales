import { Coins, Sparkles, TrendingUp } from 'lucide-react';

export function LiveIncomeTicker({
  goldPerSec,
  chakraPerSec,
  stanceLabel,
}: {
  goldPerSec: number;
  chakraPerSec: number;
  stanceLabel: string;
}) {
  const fmtRate = (v: number) =>
    v >= 100
      ? Math.round(v).toLocaleString('fr-FR')
      : v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <div className="live-income-ticker" aria-label="Gains en direct par seconde">
      <span className="lit-pulse" aria-hidden="true" />
      <TrendingUp size={12} className="lit-icon" aria-hidden="true" />
      <span className="lit-stat is-gold">
        <Coins size={11} aria-hidden="true" />
        <strong>+{fmtRate(goldPerSec)}</strong>
        <small>ryō/s</small>
      </span>
      <span className="lit-sep" aria-hidden="true">·</span>
      <span className="lit-stat is-chakra">
        <Sparkles size={11} aria-hidden="true" />
        <strong>+{fmtRate(chakraPerSec)}</strong>
        <small>chakra/s</small>
      </span>
      <span className="lit-stance">{stanceLabel}</span>
    </div>
  );
}
