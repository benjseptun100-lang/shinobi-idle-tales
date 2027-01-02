import { useMemo } from 'react';
import { Check, Crown, Flame, Gift, Sparkles } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import {
  LOGIN_CALENDAR_REWARDS,
  getLoginCalendarStatus,
  getStreakBonusLabel,
  summarizeRewardShort,
  type LoginCalendarState,
} from '@/src/lib/login-calendar';
import seasonMarketBannerAsset from "@/src/assets/images/season_market_banner_1798921469835.jpg.asset.json";
const seasonMarketBanner = seasonMarketBannerAsset.url;
import type { SoundKind } from '@/src/lib/game-sound';
import type { ScrollRevealPayload, ScrollRewardLine } from './scroll-reveal';

export function LoginCalendarPanel({
  calendar,
  onClaimSuccess,
  act,
  busy,
  notify,
  onSound,
  onScrollReveal,
}: {
  calendar: LoginCalendarState;
  onClaimSuccess: (day: number) => void;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (message: string) => void;
  onSound?: (kind: SoundKind) => void;
  onScrollReveal?: (payload: ScrollRevealPayload) => void;
}) {
  const status = useMemo(() => getLoginCalendarStatus(calendar), [calendar]);

  const handleClaim = async () => {
    if (!status.canClaim || busy) return;
    const reward = status.reward;
    const res = await act({ type: 'login-calendar-claim', day: status.nextDay, dayKey: status.today });
    if (!res) {
      notify('Réclamation non confirmée.');
      return;
    }
    onClaimSuccess(status.nextDay);
    onSound?.(reward.isGrandChest ? 'summonUR' : 'victory');
    if (res.message) notify(res.message);

    if (onScrollReveal) {
      const lines: ScrollRewardLine[] = [];
      if (reward.gems > 0) lines.push({ label: 'Gemmes', value: `+${reward.gems}`, tone: 'chakra' });
      if (reward.gold > 0) lines.push({ label: 'Ryō', value: `+${reward.gold.toLocaleString('fr-FR')}`, tone: 'gold' });
      if (reward.chakra > 0) lines.push({ label: 'Chakra', value: `+${reward.chakra}`, tone: 'chakra' });
      if (reward.medals > 0) lines.push({ label: 'Médailles d’éveil', value: `+${reward.medals}`, tone: 'success' });
      if (reward.rareScrolls > 0) lines.push({ label: 'Parchemin rare', value: `+${reward.rareScrolls}`, tone: 'gold' });
      if (reward.scrolls > 0) lines.push({ label: 'Parchemin sagesse', value: `+${reward.scrolls}`, tone: 'chakra' });
      if (reward.potions > 0) lines.push({ label: 'Potion de chakra', value: `+${reward.potions}`, tone: 'success' });

      onScrollReveal({
        id: Date.now(),
        kanji: reward.kanji,
        eyebrow: reward.isGrandChest ? 'Coffre final · Jour 7' : `Présence quotidienne · Jour ${reward.day}/7`,
        title: reward.title,
        description: reward.isGrandChest
          ? 'Votre assiduité est récompensée par le grand trésor scellé du village.'
          : 'Merci de votre fidélité ! Revenez demain pour débloquer le palier suivant.',
        accent: reward.isGrandChest ? 'epic' : 'gold',
        rewards: lines,
        actionLabel: reward.isGrandChest ? 'Superbe !' : 'Merci',
      });
    }
  };

  const days = LOGIN_CALENDAR_REWARDS.slice(0, 6);
  const grandChest = LOGIN_CALENDAR_REWARDS[6];

  return (
    <section className="login-cal-panel is-luminous" aria-label="Calendrier de connexion sur sept jours">
      <div className="panel-art-banner is-festival is-compact">
        <img src={seasonMarketBanner} alt="Festival des 7 jours" loading="lazy" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">Cycle {calendar.totalCycles + 1} · {getStreakBonusLabel(status.nextDay)}</span>
          <strong>Calendrier 7 jours</strong>
        </div>
        <div className="banner-timer-corner">
          <Flame size={12} />
          <span>{status.effectiveClaimed}/7</span>
        </div>
      </div>

      <div className="login-cal-head">
        <div>
          <p>
            {status.canClaim
              ? `Jour ${status.nextDay} disponible`
              : `Jour ${status.effectiveClaimed} récupéré · À demain`}
          </p>
          <div className="login-streak-rail" aria-hidden="true">
            <i style={{ width: `${Math.round((status.effectiveClaimed / 7) * 100)}%` }} />
          </div>
        </div>
        <Button
          size="sm"
          disabled={!status.canClaim || busy}
          onClick={() => void handleClaim()}
          className={status.canClaim ? 'login-cal-claim-btn is-ready' : 'login-cal-claim-btn'}
        >
          {status.canClaim ? (
            <>
              <Gift size={14} />
              Réclamer Jour {status.nextDay}
            </>
          ) : (
            <>
              <Check size={14} />
              Récupéré
            </>
          )}
        </Button>
      </div>

      <div className="login-cal-grid">
        {days.map((entry) => {
          const isClaimed = entry.day <= status.effectiveClaimed;
          const isToday = status.canClaim && entry.day === status.nextDay;
          return (
            <button
              key={entry.day}
              type="button"
              className={`login-cal-cell ${isClaimed ? 'is-claimed' : ''} ${isToday ? 'is-today is-shimmer' : ''}`}
              disabled={!isToday || busy}
              onClick={() => void handleClaim()}
              aria-label={`Jour ${entry.day} : ${entry.title}${isClaimed ? ' (récupéré)' : isToday ? ' (disponible)' : ''}`}
            >
              <span className="lc-day">J{entry.day}</span>
              <em className="lc-kanji" aria-hidden="true">
                {isClaimed ? '済' : entry.kanji}
              </em>
              <small className="lc-reward">{summarizeRewardShort(entry)}</small>
            </button>
          );
        })}

        <button
          type="button"
          className={`login-cal-chest ${grandChest.day <= status.effectiveClaimed ? 'is-claimed' : ''} ${status.canClaim && grandChest.day === status.nextDay ? 'is-today' : ''}`}
          disabled={!(status.canClaim && grandChest.day === status.nextDay) || busy}
          onClick={() => void handleClaim()}
          aria-label="Jour 7 : Coffre du Kage"
        >
          <span className="lc-chest-icon" aria-hidden="true">
            {grandChest.day <= status.effectiveClaimed ? <Check size={18} /> : <Crown size={18} />}
          </span>
          <div className="lc-chest-copy">
            <strong>
              <Sparkles size={12} />
              Jour 7 · {grandChest.title}
            </strong>
            <small>
              {grandChest.gems} gem. · 1 rare · 5 méd. · {grandChest.gold.toLocaleString('fr-FR')} ryō
            </small>
          </div>
        </button>
      </div>
    </section>
  );
}
