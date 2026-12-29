import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { Button } from './ui/button';
import type { Ninja } from '../lib/game';
import { cn } from '../lib/utils';
import { TALENT_RESET_GOLD_COST, canUnlockTalent, getNinjaTalentBonuses, getTalentPointsAvailable, getTalentPointsSpent, getTalentRank, getTalentTreeForNinja, type TalentNodeId } from '../lib/talents';

export interface TalentTreeProps extends ComponentPropsWithoutRef<'section'> {
  ninja: Ninja;
  gold: number;
  busy: boolean;
  onUpgradeTalent: (id: TalentNodeId) => void;
  onResetTalents: () => void;
}

/** Spend a shinobi's earned points; callbacks must use verified game actions. */
export const TalentTree = forwardRef<HTMLElement, TalentTreeProps>(function TalentTree({ ninja, gold, busy, onUpgradeTalent, onResetTalents, className, ...props }, ref) {
  const available = getTalentPointsAvailable(ninja);
  const spent = getTalentPointsSpent(ninja);
  const bonuses = getNinjaTalentBonuses(ninja);
  return <section {...props} ref={ref} className={cn('grid gap-3 rounded-lg border border-border bg-card p-3', className)} aria-label={`Talents de ${ninja.name}`}>
    <div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold">Talents · {ninja.element}</h3><strong className="text-primary">{available} points disponibles</strong></div>
    <p className="text-xs text-muted-foreground">1 point tous les 3 niveaux, +1 par éveil · SSR : +1, UR : +2.</p>
    <p className="text-xs text-primary">Puissance +{bonuses.powerPct} % · Jutsu +{bonuses.jutsuPct} % · Ultime +{bonuses.ultimatePct} %</p>
    <div className="grid gap-2">
      {getTalentTreeForNinja(ninja).map(node => {
        const rank = getTalentRank(ninja, node.id);
        const check = canUnlockTalent(ninja, node.id);
        return <div key={node.id} className="grid gap-2 rounded-md border border-border p-3">
          <div className="flex justify-between gap-2"><strong className="text-sm">{node.kanji} {node.name}</strong><span className="text-sm text-primary">{rank}/{node.maxRank}</span></div>
          <p className="text-xs text-muted-foreground">{node.summary}</p>
          <Button size="sm" variant="secondary" disabled={busy || !check.ok} onClick={() => onUpgradeTalent(node.id)} aria-label={`Améliorer ${node.name}`}>{rank >= node.maxRank ? 'Maîtrise maximale' : 'Améliorer · 1 point'}</Button>
          {!check.ok && rank < node.maxRank && <small className="text-muted-foreground">{check.reason}</small>}
        </div>;
      })}
    </div>
    <Button size="sm" variant="outline" disabled={busy || spent === 0 || gold < TALENT_RESET_GOLD_COST} onClick={onResetTalents}>Réinitialiser · {TALENT_RESET_GOLD_COST} ryō</Button>
  </section>;
});