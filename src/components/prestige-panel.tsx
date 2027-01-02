import { useState } from 'react';
import { Check, Coins, Flame, RotateCcw, Shield, Sparkles, Swords } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import type { GameState } from '@/src/lib/game';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import {
  CLAN_RELICS,
  PRESTIGE_GOLD_BONUS_PER_SEAL,
  PRESTIGE_MIN_STAGE,
  PRESTIGE_MIN_WINS,
  PRESTIGE_POWER_BONUS_PER_SEAL,
  PRESTIGE_RESET_GOLD,
  computeProjectedSeals,
  getPrestigeStats,
  getRelicRank,
  getRelicUpgradeCost,
  isPrestigeEligible,
  type RelicId,
} from '@/src/lib/prestige';
import prestigeBannerAsset from "@/src/assets/images/prestige_banner_1798921468001.jpg.asset.json";
const prestigeBanner = prestigeBannerAsset.url;
import type { ScrollRevealPayload } from './scroll-reveal';

export function PrestigePanel({
  state,
  act,
  busy,
  notify,
  onSound,
  onScrollReveal,
}: {
  state: GameState;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (msg: string) => void;
  onSound: (kind: 'ui' | 'victory') => void;
  onScrollReveal: (payload: ScrollRevealPayload) => void;
}) {
  const [confirming, setConfirming] = useState(false);

  const stats = getPrestigeStats(state);
  const eligible = isPrestigeEligible(state);
  const projected = computeProjectedSeals(state);
  const stagePct = Math.min(100, Math.round((state.stage / PRESTIGE_MIN_STAGE) * 100));
  const winsPct = Math.min(100, Math.round((state.wins / PRESTIGE_MIN_WINS) * 100));

  async function handleAscend() {
    if (!eligible || busy) return;
    const res = await act({ type: 'prestige-ascend' });
    setConfirming(false);
    if (!res) {
      notify('Impossible d’activer le Sceau du Clan.');
      return;
    }
    onSound('victory');
    const newSeals = res.state.prestige?.seals ?? stats.seals + projected;
    onScrollReveal({
      id: Date.now(),
      kanji: '印',
      eyebrow: 'Relance du Clan',
      title: 'Sceau Ancestral Brisé',
      description: 'Votre lignée renaît plus riche et plus puissante. Tous vos shinobis et talents restent intacts.',
      accent: 'epic',
      rewards: [
        { label: 'Nouveaux sceaux', value: `+${projected}`, tone: 'gold' },
        { label: 'Bonus ryō total', value: `+${newSeals * PRESTIGE_GOLD_BONUS_PER_SEAL}%`, tone: 'gold' },
        { label: 'Puissance clanique', value: `+${newSeals * PRESTIGE_POWER_BONUS_PER_SEAL}%`, tone: 'chakra' },
      ],
      actionLabel: 'Repartir au combat',
    });
    if (res.message) notify(res.message);
  }

  async function handleBuyRelic(relicId: RelicId) {
    if (busy) return;
    const res = await act({ type: 'buy-relic', relicId });
    if (res) {
      onSound('victory');
      if (res.message) notify(res.message);
    }
  }

  return (
    <section className="prestige-panel is-luminous">
      <div className="panel-art-banner is-celestial">
        <img src={prestigeBanner} alt="Sanctuaire du Phénix Doré" loading="eager" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">Héritage permanent</span>
          <strong>Sceau du Clan · Relance</strong>
        </div>
        <div className="banner-timer-corner">
          <Sparkles size={12} />
          <span>{stats.availableSeals} sceau{stats.availableSeals > 1 ? 'x' : ''}</span>
        </div>
      </div>

      <div className="prestige-head">
        <div className="prestige-seal-emblem is-pulse-gold" aria-hidden="true">
          <span>印</span>
        </div>
        <div>
          <span className="eyebrow">Ascension #{stats.ascensions + 1}</span>
          <h2>Multiplicateurs éternels</h2>
          <p>
            +{stats.goldBonusPct}% ryō · +{stats.powerBonusPct}% puissance · +{projected} sceau{projected > 1 ? 'x' : ''} à la relance
          </p>
        </div>
      </div>

      <div className="prestige-kpi-row">
        <div className="prestige-kpi is-gold">
          <Sparkles size={16} />
          <strong>{stats.availableSeals}</strong>
          <small>Sceaux dispo. / {stats.seals}</small>
        </div>
        <div className="prestige-kpi is-gold">
          <Coins size={16} />
          <strong>+{stats.goldBonusPct}%</strong>
          <small>Multiplicateur ryō</small>
        </div>
        <div className="prestige-kpi is-chakra">
          <Swords size={16} />
          <strong>+{stats.powerBonusPct}%</strong>
          <small>Puissance équipe</small>
        </div>
        <div className="prestige-kpi">
          <RotateCcw size={16} />
          <strong>{stats.ascensions}</strong>
          <small>Relances</small>
        </div>
      </div>

      {/* Permanent Clan Relics Shop */}
      <div className="relic-shop">
        <div className="relic-shop-head">
          <h3>Boutique de reliques permanentes</h3>
          <span>{stats.availableSeals} sceau{stats.availableSeals > 1 ? 'x' : ''} disponible{stats.availableSeals > 1 ? 's' : ''}</span>
        </div>
        <div className="relic-grid">
          {CLAN_RELICS.map((relic) => {
            const rank = getRelicRank(state, relic.id);
            const maxed = rank >= relic.maxRank;
            const cost = getRelicUpgradeCost(relic, rank);
            const canAfford = !maxed && stats.availableSeals >= cost;
            return (
              <article key={relic.id} className={`relic-card ${maxed ? 'is-maxed' : ''}`}>
                <div className="relic-card-top">
                  <em className="relic-kanji" aria-hidden="true">{relic.kanji}</em>
                  <div>
                    <strong>{relic.name}</strong>
                    <small>
                      {rank > 0 ? relic.effectLabel(rank) : 'Non forgée'}
                      {!maxed ? ` → ${relic.effectLabel(rank + 1)}` : ' (MAX)'}
                    </small>
                  </div>
                </div>
                <p>{relic.description}</p>
                <div className="relic-pips" aria-label={`Rang ${rank} sur ${relic.maxRank}`}>
                  {Array.from({ length: relic.maxRank }, (_, i) => (
                    <i key={i} className={i < rank ? 'is-filled' : ''} />
                  ))}
                </div>
                <Button
                  size="sm"
                  variant={canAfford ? 'default' : 'outline'}
                  disabled={busy || !canAfford}
                  onClick={() => void handleBuyRelic(relic.id)}
                >
                  {maxed
                    ? 'Rang maximal'
                    : `Améliorer · ${cost} sceau${cost > 1 ? 'x' : ''}`}
                </Button>
              </article>
            );
          })}
        </div>
      </div>

      <div className="prestige-split">
        <div className="prestige-box is-kept">
          <h3>
            <Shield size={14} />
            Conservé à jamais
          </h3>
          <ul>
            <li><Check size={13} /> Tous vos shinobis, niveaux, grades et talents</li>
            <li><Check size={13} /> Gemmes, parchemins, médailles et inventaire</li>
            <li><Check size={13} /> Campagne, exploits, village et chroniques</li>
          </ul>
        </div>
        <div className="prestige-box is-reset">
          <h3>
            <Flame size={14} />
            Réinitialisé à la relance
          </h3>
          <ul>
            <li>• Étape d’aventure ramenée à l’étape 1</li>
            <li>• Trésor ramené à {PRESTIGE_RESET_GOLD} ryō de départ</li>
            <li>• Gain immédiat : +{projected} sceau{projected > 1 ? 'x' : ''} (+{projected * PRESTIGE_GOLD_BONUS_PER_SEAL}% ryō)</li>
          </ul>
        </div>
      </div>

      {!eligible ? (
        <div className="prestige-progress">
          <div className="prestige-req-row">
            <span>Étape {state.stage}/{PRESTIGE_MIN_STAGE}</span>
            <div className="prestige-bar"><i style={{ width: `${stagePct}%` }} /></div>
          </div>
          <div className="prestige-req-row">
            <span>Victoires {state.wins}/{PRESTIGE_MIN_WINS}</span>
            <div className="prestige-bar"><i style={{ width: `${winsPct}%` }} /></div>
          </div>
          <small>Atteignez l’un des deux paliers pour débloquer votre prochaine relance.</small>
        </div>
      ) : confirming ? (
        <div className="prestige-confirm">
          <p>
            Confirmer la relance pour gagner{' '}
            <strong>+{projected} sceau{projected > 1 ? 'x' : ''}</strong> et passer à{' '}
            <strong>+{(stats.seals + projected) * PRESTIGE_GOLD_BONUS_PER_SEAL}% ryō</strong>{' '}
            permanents ?
          </p>
          <div className="prestige-confirm-btns">
            <Button disabled={busy} onClick={() => void handleAscend()}>
              <Sparkles size={15} />
              Briser le Sceau (+{projected})
            </Button>
            <Button variant="outline" onClick={() => setConfirming(false)}>
              Annuler
            </Button>
          </div>
        </div>
      ) : (
        <div className="prestige-action-row">
          <Button
            className="prestige-cta btn-luminous is-gold"
            disabled={busy}
            onClick={() => {
              onSound('ui');
              setConfirming(true);
            }}
          >
            <Sparkles size={16} />
            Activer la relance · +{projected} sceau{projected > 1 ? 'x' : ''} (+
            {projected * PRESTIGE_GOLD_BONUS_PER_SEAL}% ryō)
          </Button>
        </div>
      )}
    </section>
  );
}
