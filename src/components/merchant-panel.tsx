import { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Coins, Gem, ShoppingBag, Store } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import type { GameState } from '@/src/lib/game';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import {
  formatMerchantCountdown,
  getDailyMerchantOffers,
  msUntilNextMerchantRefresh,
  saveMerchantState,
  todayMerchantKey,
  type MerchantOffer,
  type MerchantState,
} from '@/src/lib/merchant';
import seasonMarketBannerAsset from "@/src/assets/images/season_market_banner_1798921469835.jpg.asset.json";
const seasonMarketBanner = seasonMarketBannerAsset.url;
import type { SoundKind } from '@/src/lib/game-sound';
import type { ScrollRevealPayload } from './scroll-reveal';

export function MerchantPanel({
  state,
  merchant,
  onMerchantChange,
  act,
  busy,
  notify,
  onSound,
  onScrollReveal,
}: {
  state: GameState;
  merchant: MerchantState;
  onMerchantChange: (next: MerchantState) => void;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (message: string) => void;
  onSound?: (kind: SoundKind) => void;
  onScrollReveal?: (payload: ScrollRevealPayload) => void;
}) {
  const [countdown, setCountdown] = useState(() => formatMerchantCountdown(msUntilNextMerchantRefresh()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(formatMerchantCountdown(msUntilNextMerchantRefresh()));
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const dayKey = todayMerchantKey();
  const offers = useMemo(() => getDailyMerchantOffers(dayKey), [dayKey]);
  const purchased = merchant.dayKey === dayKey ? merchant.purchasedIds : [];
  const remaining = offers.filter((o) => !purchased.includes(o.id)).length;

  const handleBuy = async (offer: MerchantOffer) => {
    if (purchased.includes(offer.id)) return;
    const res = await act({ type: 'merchant-buy', offerId: offer.id });
    if (!res) return;
    if (res.message.includes('acquis')) {
      const next: MerchantState = {
        dayKey,
        purchasedIds: [...purchased, offer.id],
      };
      onMerchantChange(next);
      saveMerchantState(next);
      onSound?.('victory');
      onScrollReveal?.({
        id: Date.now(),
        kanji: offer.kanji,
        eyebrow: 'Marchand itinérant',
        title: offer.title,
        description: offer.subtitle,
        accent: offer.tone === 'epic' ? 'epic' : offer.tone === 'chakra' ? 'chakra' : 'gold',
        rewards: [
          {
            label: 'Prix payé',
            value: `${offer.price.toLocaleString('fr-FR')} ${offer.currency === 'gold' ? 'ryō' : 'gemmes'}`,
            tone: offer.currency === 'gold' ? 'gold' : 'chakra',
          },
          { label: 'Économie', value: offer.badge, tone: 'success' },
        ],
        actionLabel: 'Merci !',
      });
    } else {
      onSound?.('hurt');
    }
    if (res.message) notify(res.message);
  };

  return (
    <section className="merchant-panel is-luminous" aria-label="Marchand itinérant quotidien">
      <div className="panel-art-banner is-festival">
        <img src={seasonMarketBanner} alt="Marché nocturne" loading="eager" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">
            <Store size={11} className="inline mr-1" /> Stock quotidien · {remaining} restante{remaining > 1 ? 's' : ''}
          </span>
          <strong>Marchand itinérant</strong>
        </div>
        <div className="banner-timer-corner" title="Prochain renouvellement des offres">
          <Clock size={12} />
          <span>{countdown}</span>
        </div>
      </div>

      <div className="merchant-grid">
        {offers.map((offer) => {
          const sold = purchased.includes(offer.id);
          const bal = offer.currency === 'gold' ? state.gold : state.gems;
          const canBuy = !sold && !busy && bal >= offer.price;
          return (
            <article key={offer.id} className={`merchant-card tone-${offer.tone} ${sold ? 'is-sold' : ''}`}>
              <div className="merchant-card-top">
                <span className="merchant-kanji" aria-hidden="true">{offer.kanji}</span>
                <span className="merchant-badge">{sold ? 'Épuisé' : offer.badge}</span>
              </div>
              <strong>{offer.title}</strong>
              <small>{offer.subtitle}</small>
              <div className="merchant-price-row">
                <span className="merchant-price">
                  {offer.currency === 'gold' ? <Coins size={13} /> : <Gem size={13} />}
                  <strong>{offer.price.toLocaleString('fr-FR')}</strong>
                  <del>{offer.originalPrice.toLocaleString('fr-FR')}</del>
                </span>
                <Button
                  size="sm"
                  variant={sold ? 'secondary' : 'default'}
                  disabled={!canBuy}
                  onClick={() => void handleBuy(offer)}
                >
                  {sold ? (
                    <>
                      <Check size={13} /> Pris
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={13} /> Acheter
                    </>
                  )}
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
