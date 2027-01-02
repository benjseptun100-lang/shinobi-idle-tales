import { Shield, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';

export type BonusRow = {
  source: string;
  effect: string;
  tone?: 'gold' | 'crimson' | 'azure' | 'jade' | 'violet';
};

export function ActiveBonusesModal({
  open,
  onOpenChange,
  totalPower,
  totalCritPct,
  goldIdleRate,
  chakraIdleRate,
  rows,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  totalPower: number;
  totalCritPct: number;
  goldIdleRate: number;
  chakraIdleRate: number;
  rows: BonusRow[];
}) {
  const activeRows = rows.filter((r) => r.effect.trim().length > 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="active-bonuses-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles size={17} />
            Résumé des bonus actifs
          </DialogTitle>
          <DialogDescription>
            Cumul de tous vos modificateurs de puissance, critique, ryō et chakra.
          </DialogDescription>
        </DialogHeader>

        <div className="abm-summary">
          <div className="abm-stat">
            <span>
              <Shield size={12} /> Puissance
            </span>
            <strong>{totalPower.toLocaleString('fr-FR')}</strong>
          </div>
          <div className="abm-stat">
            <span>Critique bonus</span>
            <strong>+{totalCritPct} %</strong>
          </div>
          <div className="abm-stat">
            <span>Revenus idle</span>
            <strong>
              {goldIdleRate.toFixed(1)} ryō/s · {chakraIdleRate.toFixed(1)} ch/s
            </strong>
          </div>
        </div>

        <div className="abm-list">
          {activeRows.length === 0 ? (
            <p className="abm-empty">Aucun bonus additionnel actif pour le moment.</p>
          ) : (
            activeRows.map((row) => (
              <div key={row.source} className={`abm-row tone-${row.tone ?? 'gold'}`}>
                <span className="abm-source">{row.source}</span>
                <strong className="abm-effect">{row.effect}</strong>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
