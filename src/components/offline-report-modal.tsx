import { Clock, Coins, Flame, Gift, Sparkles, X } from 'lucide-react';
import prestigeBannerAsset from "@/src/assets/images/prestige_banner_1798921468001.jpg.asset.json";
const prestigeBanner = prestigeBannerAsset.url;
import { Button } from '@/src/components/ui/button';

function formatElapsed(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m} min`;
  return `${s} s`;
}

export function OfflineReportModal({
  open,
  seconds,
  idleGold,
  idleChakra,
  goldMult,
  idleMult,
  busy,
  onClaim,
  onClose,
}: {
  open: boolean;
  seconds: number;
  idleGold: number;
  idleChakra: number;
  goldMult: number;
  idleMult: number;
  busy: boolean;
  onClaim: () => void | Promise<void>;
  onClose: () => void;
}) {
  if (!open) return null;

  const estGold = Math.round(idleGold * goldMult * idleMult);
  const estChakra = Math.round(idleChakra * idleMult);

  return (
    <div className="sg-backdrop offline-backdrop" role="dialog" aria-modal="true" aria-label="Rapport de retour hors-ligne" onClick={onClose}>
      <div className="offline-modal is-illustrated" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="offline-close" onClick={onClose} aria-label="Fermer le rapport">
          <X size={16} />
        </button>

        <div className="offline-hero-banner">
          <img src={prestigeBanner} alt="" aria-hidden="true" />
          <div className="panel-art-veil" aria-hidden="true" />
          <div className="offline-crest" aria-hidden="true">
            <span className="offline-ring" />
            <span className="offline-kanji">帰</span>
          </div>
        </div>

        <span className="eyebrow">Pendant votre absence</span>
        <h2>Rapport de retour</h2>
        <p className="offline-sub">
          <Clock size={13} /> Veille : <strong>{formatElapsed(seconds)}</strong>
        </p>

        <div className="offline-rewards-grid">
          <div className="offline-reward-tile tone-gold">
            <Coins size={18} />
            <div>
              <small>Ryō amassés</small>
              <strong>+{estGold.toLocaleString('fr-FR')}</strong>
            </div>
          </div>
          <div className="offline-reward-tile tone-chakra">
            <Flame size={18} />
            <div>
              <small>Chakra récolté</small>
              <strong>+{estChakra.toLocaleString('fr-FR')}</strong>
            </div>
          </div>
        </div>

        {(goldMult > 1 || idleMult > 1) && (
          <div className="offline-mult-row">
            <Sparkles size={13} />
            <span>
              Bonus actifs : ×{(goldMult * idleMult).toFixed(2)} ryō · ×{idleMult.toFixed(2)} chakra
            </span>
          </div>
        )}

        <div className="offline-actions">
          <Button className="btn-luminous is-gold" disabled={busy} onClick={() => void onClaim()}>
            <Gift size={15} />
            Tout récolter
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Plus tard
          </Button>
        </div>
      </div>
    </div>
  );
}
