import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { Button } from './ui/button';
import type { GameState } from '../lib/game';
import { RARE_SCROLL_COST } from '../lib/game-actions';
import { cn } from '../lib/utils';

export interface BagPanelProps extends ComponentPropsWithoutRef<'section'> {
  items: GameState['items'];
  chakra: number;
  busy: boolean;
  onUseItem: (item: 'potion' | 'scroll' | 'rareScroll') => void;
  onCraft: () => void;
}

/** Inventory and alchemy controls; ownership and costs stay in game actions. */
export const BagPanel = forwardRef<HTMLElement, BagPanelProps>(function BagPanel({ items, chakra, busy, onUseItem, onCraft, className, ...props }, ref) {
  const entries = [
    { id: 'potion', name: 'Potion de chakra', description: '+100 chakra' },
    { id: 'scroll', name: 'Parchemin de sagesse', description: '+250 XP' },
    { id: 'rareScroll', name: 'Parchemin rare', description: '+750 XP, +120 chakra et +1 médaille' },
  ] as const;
  return <section {...props} ref={ref} className={cn('grid gap-3', className)} aria-label="Sacoche et artisanat">
    <h2 className="font-semibold">Votre sacoche</h2>
    <p className="text-sm text-muted-foreground">Médailles d’éveil : {items?.medal ?? 0}</p>
    <div className="grid gap-3 sm:grid-cols-3">{entries.map(item => <article key={item.id} className="grid gap-3 rounded-lg border border-border bg-card p-4">
      <h3 className="text-sm font-semibold">{item.name}</h3><strong className="text-xl text-primary">{items?.[item.id] ?? 0}</strong>
      <p className="text-xs text-muted-foreground">{item.description}</p>
      <Button variant="secondary" disabled={busy || (items?.[item.id] ?? 0) < 1} onClick={() => onUseItem(item.id)} aria-label={`Utiliser ${item.name}`}>Utiliser</Button>
    </article>)}</div>
    <div className="grid gap-3 rounded-lg border border-border bg-card p-4">
      <h3 className="font-semibold">Artisanat de parchemins</h3>
      <p className="text-sm text-muted-foreground">Un parchemin rare contre {RARE_SCROLL_COST.scrolls} parchemins de sagesse et {RARE_SCROLL_COST.chakra} chakra.</p>
      <Button disabled={busy || (items?.scroll ?? 0) < RARE_SCROLL_COST.scrolls || chakra < RARE_SCROLL_COST.chakra} onClick={onCraft}>Forger un parchemin rare</Button>
    </div>
  </section>;
});