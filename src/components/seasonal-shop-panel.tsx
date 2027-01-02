import { Check, Palette, Sparkles } from 'lucide-react';
import seasonMarketBannerAsset from "@/src/assets/images/season_market_banner_1798921469835.jpg.asset.json";
const seasonMarketBanner = seasonMarketBannerAsset.url;
import { Button } from '@/src/components/ui/button';
import type { GameState } from '@/src/lib/game';
import {
  SEASONAL_DECORS,
  saveSeasonalShopState,
  type SeasonalDecorId,
  type SeasonalShopState,
} from '@/src/lib/seasonal-shop';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';

export function SeasonalShopPanel({
  state,
  shop,
  onShopChange,
  act,
  busy,
  notify,
  onSound,
}: {
  state: GameState;
  shop: SeasonalShopState;
  onShopChange: (next: SeasonalShopState) => void;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (msg: string) => void;
  onSound: (kind: 'upgrade' | 'victory' | 'ui') => void;
}) {
  const handleSelectOrBuy = async (id: SeasonalDecorId) => {
    const def = SEASONAL_DECORS.find((d) => d.id === id);
    if (!def || busy) return;

    if (shop.ownedIds.includes(id)) {
      const next: SeasonalShopState = { ...shop, equippedId: id };
      onShopChange(next);
      saveSeasonalShopState(next);
      onSound('ui');
      notify(`Décor équipé : ${def.kanji} ${def.name}`);
      return;
    }

    const canAfford =
      def.currency === 'gold' ? state.gold >= def.price : state.gems >= def.price;
    if (!canAfford) {
      notify(
        `Requis : ${def.price.toLocaleString('fr-FR')} ${def.currency === 'gold' ? 'ryō' : 'gemmes'}.`
      );
      return;
    }

    const res = await act({ type: 'seasonal-buy', decorId: id });
    if (res) {
      const next: SeasonalShopState = {
        ownedIds: [...shop.ownedIds, id],
        equippedId: id,
      };
      onShopChange(next);
      saveSeasonalShopState(next);
      onSound('victory');
      notify(res.message || `${def.kanji} ${def.name} débloqué et équipé !`);
    }
  };

  return (
    <section className="seasonal-shop-panel" aria-label="Boutique saisonnière du village">
      <div className="panel-art-banner is-emerald">
        <img src={seasonMarketBanner} alt="" className="panel-art-banner-img" loading="lazy" decoding="async" aria-hidden="true" />
        <div className="panel-art-banner-scrim" aria-hidden="true" />
        <div className="panel-art-banner-content">
          <div>
            <span className="eyebrow">
              <Palette size={12} /> Esthétique de Konoha
            </span>
            <h2>Bannières &amp; Décors saisonniers</h2>
            <p className="panel-art-banner-sub">
              Teintez l’ambiance de votre village et de votre espace shinobi.
            </p>
          </div>
          <span className="ssp-owned">
            {shop.ownedIds.length}/{SEASONAL_DECORS.length} acquis
          </span>
        </div>
      </div>

      <div className="ssp-grid">
        {SEASONAL_DECORS.map((decor) => {
          const owned = shop.ownedIds.includes(decor.id);
          const active = shop.equippedId === decor.id;
          const canAfford =
            decor.currency === 'gold' ? state.gold >= decor.price : state.gems >= decor.price;

          return (
            <div
              key={decor.id}
              className={`ssp-card ${active ? 'is-active' : ''} ${owned ? 'is-owned' : ''}`}
              style={{
                ['--decor-accent' as string]: decor.accentHex,
                ['--decor-tint' as string]: decor.bgTint,
              }}
            >
              <div className="ssp-card-top">
                <span className="ssp-kanji" aria-hidden="true">
                  {decor.kanji}
                </span>
                <div className="ssp-info">
                  <small className="ssp-season">{decor.season}</small>
                  <strong>{decor.name}</strong>
                </div>
              </div>
              <p className="ssp-desc">{decor.description}</p>
              <Button
                size="sm"
                variant={active ? 'secondary' : owned ? 'outline' : 'default'}
                disabled={busy || (!owned && !canAfford)}
                onClick={() => void handleSelectOrBuy(decor.id)}
              >
                {active ? (
                  <>
                    <Check size={12} />
                    Équipé
                  </>
                ) : owned ? (
                  'Équiper'
                ) : (
                  <>
                    <Sparkles size={12} />
                    {decor.price.toLocaleString('fr-FR')}{' '}
                    {decor.currency === 'gold' ? 'ryō' : 'gemmes'}
                  </>
                )}
              </Button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
