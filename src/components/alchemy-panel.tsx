import { FlaskConical, Leaf, Sparkles } from 'lucide-react';
import alchemyBannerAsset from "@/src/assets/images/alchemy_banner_1798919350693.jpg.asset.json";
const alchemyBanner = alchemyBannerAsset.url;
import { Button } from '@/src/components/ui/button';
import type { GameState } from '@/src/lib/game';
import {
  ELIXIR_DEFS,
  formatElixirTimer,
  saveAlchemyState,
  type AlchemyState,
  type ElixirId,
} from '@/src/lib/alchemy';
import {
  getHerbForElixir,
  saveGreenhouseState,
  type GreenhouseState,
} from '@/src/lib/greenhouse';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';

export function AlchemyPanel({
  state,
  alchemy,
  onAlchemyChange,
  greenhouse,
  onGreenhouseChange,
  now,
  act,
  busy,
  notify,
  onSound,
}: {
  state: GameState;
  alchemy: AlchemyState;
  onAlchemyChange: (next: AlchemyState) => void;
  greenhouse?: GreenhouseState;
  onGreenhouseChange?: (next: GreenhouseState) => void;
  now: number;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (msg: string) => void;
  onSound: (kind: 'upgrade' | 'victory' | 'ui') => void;
}) {
  const handleBrew = async (elixirId: ElixirId) => {
    const def = ELIXIR_DEFS.find((e) => e.id === elixirId);
    if (!def || busy) return;
    const herb = getHerbForElixir(elixirId);
    const herbStock = herb && greenhouse ? (greenhouse.herbs[herb.id] ?? 0) : 0;
    const useHerb = herbStock > 0;
    const effGold = useHerb ? Math.round(def.goldCost * 0.5) : def.goldCost;
    const effChakra = useHerb ? Math.round(def.chakraCost * 0.5) : def.chakraCost;

    if (state.gold < effGold || state.chakra < effChakra) {
      notify(`Requis : ${effGold.toLocaleString('fr-FR')} ryō et ${effChakra} chakra.`);
      return;
    }
    const res = await act(
      useHerb ? { type: 'alchemy-brew', elixirId, useHerb: true } : { type: 'alchemy-brew', elixirId }
    );
    if (res) {
      const currentExp = Math.max(Date.now(), alchemy[elixirId] ?? 0);
      const next: AlchemyState = {
        ...alchemy,
        [elixirId]: Math.min(Date.now() + 900000, currentExp + def.durationSec * 1000),
      };
      onAlchemyChange(next);
      saveAlchemyState(next);
      if (useHerb && herb && greenhouse && onGreenhouseChange) {
        const nextGh: GreenhouseState = {
          ...greenhouse,
          herbs: {
            ...greenhouse.herbs,
            [herb.id]: Math.max(0, (greenhouse.herbs[herb.id] ?? 0) - 1),
          },
        };
        onGreenhouseChange(nextGh);
        saveGreenhouseState(nextGh);
      }
      onSound('upgrade');
      if (res.message) notify(res.message);
    }
  };

  return (
    <section className="alchemy-panel" aria-label="Atelier d’alchimie">
      <div className="alc-head">
        <div>
          <span className="alc-kicker">
            <FlaskConical size={13} />
            Distillerie du Village
          </span>
          <h3>Atelier d’Alchimie</h3>
          <p>
            Préparez des élixirs temporaires (5 min cumulables jusqu’à 15 min) pour
            amplifier vos gains, vos critiques et votre puissance. Les plantes de la serre
            divisent le coût par 2.
          </p>
        </div>
      </div>

      <div className="panel-art-banner">
        <img src={alchemyBanner} alt="Distillerie d’alchimie shinobi illuminée par des lanternes" loading="lazy" decoding="async" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">Alchimie · 錬金</span>
          <strong>Élixirs de chakra & potions de combat</strong>
        </div>
      </div>

      <div className="alc-grid">
        {ELIXIR_DEFS.map((def) => {
          const exp = alchemy[def.id] ?? 0;
          const remainingSec = exp > now ? Math.ceil((exp - now) / 1000) : 0;
          const herb = getHerbForElixir(def.id);
          const herbStock = herb && greenhouse ? (greenhouse.herbs[herb.id] ?? 0) : 0;
          const useHerb = herbStock > 0;
          const effGold = useHerb ? Math.round(def.goldCost * 0.5) : def.goldCost;
          const effChakra = useHerb ? Math.round(def.chakraCost * 0.5) : def.chakraCost;
          const canAfford = state.gold >= effGold && state.chakra >= effChakra;
          return (
            <div
              key={def.id}
              className={`alc-card tone-${def.tone} ${remainingSec > 0 ? 'is-active' : ''}`}
            >
              <div className="alc-card-top">
                <div className="alc-seal" aria-hidden="true">
                  {def.kanji}
                </div>
                <div className="alc-info">
                  <strong>{def.name}</strong>
                  <small>{def.shortEffect}</small>
                </div>
                {remainingSec > 0 && (
                  <span className="alc-timer">{formatElixirTimer(remainingSec)}</span>
                )}
              </div>

              <div className="alc-cost">
                <span>{effGold.toLocaleString('fr-FR')} ryō</span>
                <span>{effChakra} chakra</span>
                {useHerb && herb && (
                  <span className="alc-herb-tag" title={`1 ${herb.name} consommé`}>
                    <Leaf size={10} />
                    −50 % ({herbStock})
                  </span>
                )}
              </div>

              <Button
                size="sm"
                variant={remainingSec > 0 ? 'outline' : 'default'}
                disabled={busy || !canAfford}
                onClick={() => void handleBrew(def.id)}
              >
                <Sparkles size={12} />
                {remainingSec > 0 ? 'Prolonger (+5 min)' : 'Préparer'}
              </Button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
