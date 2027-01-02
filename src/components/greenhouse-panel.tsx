import { Leaf, Sprout, Sparkles } from 'lucide-react';
import greenhouseBannerAsset from "@/src/assets/images/greenhouse_banner_1798919351220.jpg.asset.json";
const greenhouseBanner = greenhouseBannerAsset.url;
import { Button } from '@/src/components/ui/button';
import type { GameState } from '@/src/lib/game';
import {
  HERB_DEFS,
  countReadyPlots,
  formatGrowTimer,
  getEffectiveGrowMs,
  getHerbDef,
  saveGreenhouseState,
  type GreenhouseState,
  type HerbId,
} from '@/src/lib/greenhouse';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';

export function GreenhousePanel({
  state,
  greenhouse,
  onGreenhouseChange,
  now,
  act,
  busy,
  notify,
  onSound,
}: {
  state: GameState;
  greenhouse: GreenhouseState;
  onGreenhouseChange: (next: GreenhouseState) => void;
  now: number;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (msg: string) => void;
  onSound: (kind: 'upgrade' | 'victory' | 'ui') => void;
}) {
  const sanctuaireLevel = state.rpg.buildings.sanctuaire ?? 1;
  const readyCount = countReadyPlots(greenhouse, now);

  const handleHarvest = async (herbId: HerbId) => {
    const def = getHerbDef(herbId);
    if (!def || busy) return;
    const plotIdx = greenhouse.plots.findIndex((p) => p.herbId === herbId);
    const plot = greenhouse.plots[plotIdx];
    if (!plot || plot.readyAt === 0 || plot.readyAt > now) return;

    const res = await act({ type: 'greenhouse-harvest', herbId, count: 1 });
    if (res) {
      const nextReadyAt = Date.now() + getEffectiveGrowMs(herbId, sanctuaireLevel);
      const nextPlots = greenhouse.plots.map((p, idx) =>
        idx === plotIdx ? { ...p, readyAt: nextReadyAt } : p
      );
      const nextState: GreenhouseState = {
        herbs: {
          ...greenhouse.herbs,
          [herbId]: (greenhouse.herbs[herbId] ?? 0) + 1,
        },
        plots: nextPlots,
        totalHarvested: greenhouse.totalHarvested + 1,
      };
      onGreenhouseChange(nextState);
      saveGreenhouseState(nextState);
      onSound('upgrade');
      notify(res.message || `${def.kanji} ${def.name} récolté ! −50 % sur ${def.elixirLabel}.`);
    }
  };

  const handleHarvestAll = async () => {
    if (busy || readyCount === 0) return;
    const readyHerbs = greenhouse.plots.filter((p) => p.readyAt > 0 && p.readyAt <= now);
    if (readyHerbs.length === 0) return;
    const res = await act({
      type: 'greenhouse-harvest',
      herbId: readyHerbs[0]!.herbId,
      count: readyHerbs.length,
    });
    if (res) {
      const nextHerbs = { ...greenhouse.herbs };
      const nextPlots = greenhouse.plots.map((p) => {
        if (p.readyAt > 0 && p.readyAt <= now) {
          nextHerbs[p.herbId] = (nextHerbs[p.herbId] ?? 0) + 1;
          return { ...p, readyAt: Date.now() + getEffectiveGrowMs(p.herbId, sanctuaireLevel) };
        }
        return p;
      });
      const nextState: GreenhouseState = {
        herbs: nextHerbs,
        plots: nextPlots,
        totalHarvested: greenhouse.totalHarvested + readyHerbs.length,
      };
      onGreenhouseChange(nextState);
      saveGreenhouseState(nextState);
      onSound('victory');
      notify(
        `Serre récoltée · +${readyHerbs.length} plante${readyHerbs.length > 1 ? 's' : ''} médicinale${readyHerbs.length > 1 ? 's' : ''} !`
      );
    }
  };

  return (
    <section className="greenhouse-panel" aria-label="Serre médicinale">
      <div className="gh-head">
        <div>
          <span className="gh-kicker">
            <Sprout size={13} />
            Jardin du Sanctuaire (Niv. {sanctuaireLevel})
          </span>
          <h3>Serre Médicinale</h3>
          <p>
            Cultivez des plantes rares qui divisent par deux le coût en ryō et en chakra
            des élixirs de l’Atelier d’Alchimie.
          </p>
        </div>
        {readyCount > 1 && (
          <Button
            size="sm"
            variant="default"
            disabled={busy}
            onClick={() => void handleHarvestAll()}
          >
            <Sparkles size={13} />
            Tout récolter ({readyCount})
          </Button>
        )}
      </div>

      <div className="panel-art-banner is-jade">
        <img src={greenhouseBanner} alt="Serre médicinale shinobi au lever du soleil" loading="lazy" decoding="async" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">Jardin Sacré · 薬草</span>
          <strong>Plantes rares pour diviser le coût des élixirs</strong>
        </div>
      </div>

      <div className="gh-grid">
        {HERB_DEFS.map((def) => {
          const plot = greenhouse.plots.find((p) => p.herbId === def.id);
          const readyAt = plot?.readyAt ?? 0;
          const remainingMs = Math.max(0, readyAt - now);
          const growMs = getEffectiveGrowMs(def.id, sanctuaireLevel);
          const progressPct =
            readyAt > 0 ? Math.max(0, Math.min(100, ((growMs - remainingMs) / growMs) * 100)) : 0;
          const isReady = readyAt > 0 && remainingMs <= 0;
          const stock = greenhouse.herbs[def.id] ?? 0;

          return (
            <div
              key={def.id}
              className={`gh-plot tone-${def.tone} ${isReady ? 'is-ready' : ''}`}
            >
              <div className="gh-plot-top">
                <span className="gh-seal" aria-hidden="true">
                  {def.kanji}
                </span>
                <div className="gh-info">
                  <strong>{def.name}</strong>
                  <small>Pour {def.elixirLabel}</small>
                </div>
                <span className="gh-stock" title="Stock disponible">
                  <Leaf size={11} />
                  {stock}
                </span>
              </div>

              <div className="gh-bar-wrap" aria-hidden="true">
                <div className="gh-bar-fill" style={{ width: `${isReady ? 100 : progressPct}%` }} />
              </div>

              <div className="gh-footer">
                <span className="gh-status">
                  {isReady ? 'Prêt à récolter' : formatGrowTimer(remainingMs / 1000)}
                </span>
                <Button
                  size="sm"
                  variant={isReady ? 'default' : 'outline'}
                  disabled={busy || !isReady}
                  onClick={() => void handleHarvest(def.id)}
                >
                  {isReady ? 'Récolter' : 'En pousse'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
