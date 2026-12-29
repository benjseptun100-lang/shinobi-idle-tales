import { Button } from './ui/button';
import { Coins, FlaskConical, Scroll, Award } from 'lucide-react';
import { SHOP_ITEM_COSTS, type ActionResult, type GameAction } from '@/lib/game-actions';

interface VillageShopProps {
  gold: number;
  busy: boolean;
  act: (action: GameAction) => Promise<ActionResult | null>;
  notify: (msg: string) => void;
}

const SHOP_WARES = [
  { id: 'potion', name: 'Potion de chakra', cost: SHOP_ITEM_COSTS.potion, desc: '+100 chakra à utiliser depuis le sac', icon: FlaskConical },
  { id: 'scroll', name: 'Parchemin de sagesse', cost: SHOP_ITEM_COSTS.scroll, desc: '+250 XP à utiliser depuis le sac', icon: Scroll },
  { id: 'medal', name: 'Médaille d’éveil', cost: SHOP_ITEM_COSTS.medal, desc: 'Composant pour les paliers ninja', icon: Award },
] as const;

export function VillageShop({ gold, busy, act, notify }: VillageShopProps) {
  async function buyItem(item: typeof SHOP_WARES[number]) {
    if (gold < item.cost) {
      notify('Ryō insuffisants !');
      return;
    }
    const res = await act({ type: 'buy-shop-item', item: item.id });
    notify(res?.message || 'Action non confirmée. Réessayez.');
  }

  return (
    <section className="grid gap-3 rounded-xl border border-border bg-card p-4 mt-4" aria-label="Brocanteur du village">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2">
            <Coins className="text-primary w-4 h-4" />
            Échoppe du Brocanteur
          </h2>
          <p className="text-xs text-muted-foreground">Fournitures d’alchimie contre vos ryō d’exploration</p>
        </div>
        <span className="text-xs font-semibold text-primary">{gold.toLocaleString('fr-FR')} Ryō</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {SHOP_WARES.map(ware => (
          <div key={ware.id} className="flex flex-col justify-between p-3 rounded-lg border border-border bg-background gap-2">
            <div>
              <div className="flex items-center gap-1.5 font-semibold text-xs">
                <ware.icon className="w-4 h-4 text-primary" />
                {ware.name}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">{ware.desc}</p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="w-full mt-1 text-xs"
              disabled={busy || gold < ware.cost}
              onClick={() => void buyItem(ware)}
            >
              Acheter · {ware.cost.toLocaleString('fr-FR')} ryō
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
