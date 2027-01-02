import { Recycle } from 'lucide-react';
import recyclerForgeBannerAsset from "@/src/assets/images/recycler_forge_banner_1798922454969.jpg.asset.json";
const recyclerForgeBanner = recyclerForgeBannerAsset.url;
import { Button } from '@/src/components/ui/button';
import type { GameState } from '@/src/lib/game';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';

export const RECYCLE_RECIPES = [
  {
    id: 'potions-to-medal',
    label: '3 Potions → 1 Médaille',
    inputItem: 'potion' as const,
    inputQty: 3,
    outputLabel: '+1 médaille d’éveil',
    gemsGain: 0,
    medalsGain: 1,
  },
  {
    id: 'scrolls-to-gems',
    label: '3 Parchemins → 25 Gemmes',
    inputItem: 'scroll' as const,
    inputQty: 3,
    outputLabel: '+25 gemmes',
    gemsGain: 25,
    medalsGain: 0,
  },
  {
    id: 'rare-to-gems',
    label: '1 Parchemin rare → 60 Gemmes + 2 Médailles',
    inputItem: 'rareScroll' as const,
    inputQty: 1,
    outputLabel: '+60 gemmes · +2 médailles',
    gemsGain: 60,
    medalsGain: 2,
  },
  {
    id: 'medals-to-gems',
    label: '5 Médailles → 40 Gemmes',
    inputItem: 'medal' as const,
    inputQty: 5,
    outputLabel: '+40 gemmes',
    gemsGain: 40,
    medalsGain: 0,
  },
] as const;

export type RecycleRecipeId = (typeof RECYCLE_RECIPES)[number]['id'];

export function RecyclerPanel({
  state,
  act,
  busy,
  notify,
  onSound,
}: {
  state: GameState;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (msg: string) => void;
  onSound: (kind: 'upgrade' | 'ui') => void;
}) {
  const handleRecycle = async (recipeId: RecycleRecipeId) => {
    if (busy) return;
    const res = await act({ type: 'recycle-item', recipeId });
    if (res) {
      onSound('upgrade');
      if (res.message) notify(res.message);
    }
  };

  return (
    <section className="recycler-panel" aria-label="Recyclage des surplus">
      <div className="panel-art-banner is-gold">
        <img src={recyclerForgeBanner} alt="" className="panel-art-banner-img" loading="lazy" decoding="async" aria-hidden="true" />
        <div className="panel-art-banner-scrim" aria-hidden="true" />
        <div className="panel-art-banner-content">
          <div>
            <span className="eyebrow">
              <Recycle size={12} /> Comptoir d’Échange
            </span>
            <h2>Recyclage des Surplus</h2>
            <p className="panel-art-banner-sub">
              Convertissez consommables et médailles excédentaires en gemmes et matériaux rares.
            </p>
          </div>
        </div>
      </div>

      <div className="rec-grid">
        {RECYCLE_RECIPES.map((r) => {
          const owned = state.items?.[r.inputItem] ?? 0;
          const canDo = owned >= r.inputQty;
          return (
            <div key={r.id} className={`rec-card ${canDo ? 'is-ready' : ''}`}>
              <div className="rec-top">
                <strong>{r.label}</strong>
                <span>
                  Stock : {owned}/{r.inputQty}
                </span>
              </div>
              <small>{r.outputLabel}</small>
              <Button
                size="sm"
                variant={canDo ? 'default' : 'outline'}
                disabled={busy || !canDo}
                onClick={() => void handleRecycle(r.id)}
              >
                <Recycle size={12} />
                Recycler
              </Button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
