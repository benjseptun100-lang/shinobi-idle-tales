import { useMemo, useState } from 'react';
import { Check, Flame, ShieldAlert, Swords, Trophy } from 'lucide-react';
import weeklyRaidBannerAsset from "@/src/assets/images/weekly_raid_banner_1798921466898.jpg.asset.json";
const weeklyRaidBanner = weeklyRaidBannerAsset.url;
import bossCrimsonKitsuneAsset from "@/src/assets/images/boss_crimson_kitsune_1798919352978.jpg.asset.json";
const bossCrimsonKitsune = bossCrimsonKitsuneAsset.url;
import bossSusanooWarlordAsset from "@/src/assets/images/boss_susanoo_warlord_1798919352312.jpg.asset.json";
const bossSusanooWarlord = bossSusanooWarlordAsset.url;
import enemyBossArtAsset from "@/src/assets/images/enemy_boss_1798824731282.jpg.asset.json";
const enemyBossArt = enemyBossArtAsset.url;
import { Button } from '@/src/components/ui/button';
import type { Ninja } from '@/src/lib/game';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import type { SoundKind } from '@/src/lib/game-sound';
import {
  MAX_DAILY_RAID_ATTEMPTS,
  WEEKLY_RAID_CHESTS,
  computeRaidStrikeDamage,
  getWeeklyRaidBoss,
  saveWeeklyRaid,
  type RaidChestDef,
  type WeeklyRaidProgress,
} from '@/src/lib/weekly-raid';
import type { ScrollRevealPayload, ScrollRewardLine } from './scroll-reveal';

function getRaidBossArt(weekKey: string): string {
  const num = parseInt(weekKey.split('-W')[1] ?? '1', 10) || 1;
  return [bossCrimsonKitsune, bossSusanooWarlord, enemyBossArt][num % 3] ?? bossCrimsonKitsune;
}

export function WeeklyRaidPanel({
  team,
  teamPower,
  raid,
  onRaidChange,
  act,
  busy,
  notify,
  onSound,
  onScrollReveal,
}: {
  team: Ninja[];
  teamPower: number;
  raid: WeeklyRaidProgress;
  onRaidChange: (next: WeeklyRaidProgress) => void;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (message: string) => void;
  onSound?: (kind: SoundKind) => void;
  onScrollReveal?: (payload: ScrollRevealPayload) => void;
}) {
  const [lastHit, setLastHit] = useState<{ id: number; dmg: number; bonusPct: number } | null>(null);
  const [striking, setStriking] = useState(false);
  const boss = useMemo(() => getWeeklyRaidBoss(), []);
  const bossArt = useMemo(() => getRaidBossArt(raid.weekKey), [raid.weekKey]);
  const remaining = Math.max(0, MAX_DAILY_RAID_ATTEMPTS - raid.attemptsUsed);
  const maxThreshold = WEEKLY_RAID_CHESTS[WEEKLY_RAID_CHESTS.length - 1]?.threshold ?? 420_000;
  const pct = Math.min(100, Math.round((raid.totalDamage / maxThreshold) * 100));

  const strikeBoss = () => {
    if (remaining <= 0 || striking) return;
    setStriking(true);
    const hit = computeRaidStrikeDamage(team, teamPower, boss);
    const next: WeeklyRaidProgress = {
      ...raid,
      totalDamage: raid.totalDamage + hit.damage,
      bestHit: Math.max(raid.bestHit, hit.damage),
      attemptsUsed: raid.attemptsUsed + 1,
    };
    saveWeeklyRaid(next);
    onRaidChange(next);
    setLastHit({ id: Date.now(), dmg: hit.damage, bonusPct: hit.weaknessBonusPct });
    onSound?.(hit.weaknessBonusPct > 0 ? 'ultimate' : 'attack');
    notify(
      `Assaut : ${hit.damage.toLocaleString('fr-FR')} dég.${hit.weaknessBonusPct > 0 ? ` (+${hit.weaknessBonusPct} %)` : ''}`
    );
    window.setTimeout(() => setStriking(false), 540);
  };

  const claimChest = async (chest: RaidChestDef) => {
    if (busy || raid.totalDamage < chest.threshold || raid.claimedChestIds.includes(chest.id)) return;
    const res = await act({ type: 'weekly-raid-claim', chestId: chest.id });
    if (!res) {
      notify('Réclamation du coffre non confirmée.');
      return;
    }
    const next: WeeklyRaidProgress = {
      ...raid,
      claimedChestIds: [...raid.claimedChestIds, chest.id],
    };
    saveWeeklyRaid(next);
    onRaidChange(next);
    onSound?.(chest.rareScrolls > 0 ? 'summonUR' : 'victory');
    if (res.message) notify(res.message);

    if (onScrollReveal) {
      const lines: ScrollRewardLine[] = [
        { label: 'Gemmes', value: `+${chest.gems}`, tone: 'chakra' },
        { label: 'Ryō', value: `+${chest.gold.toLocaleString('fr-FR')}`, tone: 'gold' },
        { label: 'Chakra', value: `+${chest.chakra}`, tone: 'chakra' },
        { label: 'Médailles', value: `+${chest.medals}`, tone: 'success' },
      ];
      if (chest.scrolls > 0) lines.push({ label: 'Parchemin sagesse', value: `+${chest.scrolls}`, tone: 'chakra' });
      if (chest.rareScrolls > 0) lines.push({ label: 'Parchemin rare', value: `+${chest.rareScrolls}`, tone: 'gold' });
      onScrollReveal({
        id: Date.now(),
        kanji: chest.kanji,
        eyebrow: `Raid hebdo · ${chest.threshold.toLocaleString('fr-FR')} dég.`,
        title: chest.label,
        description: `Vous percez les défenses de ${boss.name}.`,
        accent: chest.rareScrolls > 0 ? 'epic' : 'gold',
        rewards: lines,
        actionLabel: 'Excellent',
      });
    }
  };

  return (
    <section className="weekly-raid-panel is-luminous" aria-label="Boss hebdomadaire et coffres de raid">
      <div className="panel-art-banner is-crimson">
        <img src={weeklyRaidBanner} alt="Arène de raid" loading="eager" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">Raid · Semaine {raid.weekKey.split('-W')[1] ?? raid.weekKey}</span>
          <strong>{boss.name}</strong>
        </div>
        <div className="banner-timer-corner">
          <Swords size={12} />
          <span>{remaining}/{MAX_DAILY_RAID_ATTEMPTS}</span>
        </div>
      </div>

      <div className={`challenge-duel-stage is-raid ${striking ? 'is-striking' : ''}`}>
        <div className={`cds-portrait is-boss ${striking ? 'is-hit-shake' : ''}`}>
          <img src={bossArt} alt={boss.name} />
          <span className="cds-kanji" aria-hidden="true">{boss.kanji}</span>
        </div>
        <div className="cds-info">
          <small className="cds-meta">
            {boss.title} · Faiblesse {boss.weakness} (+20 %/shinobi)
          </small>
          <strong className="cds-name">{boss.name}</strong>
          <div className="cds-power-meter">
            <div className="cds-power-labels">
              <span>
                <Trophy size={11} className="inline mr-1 text-primary" />
                {raid.totalDamage.toLocaleString('fr-FR')} / {maxThreshold.toLocaleString('fr-FR')} dég.
              </span>
              {raid.bestHit > 0 && (
                <strong>Record {raid.bestHit.toLocaleString('fr-FR')}</strong>
              )}
            </div>
            <div className="wraid-progress-track">
              <i style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
        {lastHit && (
          <span key={lastHit.id} className="cds-hit-pop tone-crit">
            −{lastHit.dmg.toLocaleString('fr-FR')}
            {lastHit.bonusPct > 0 ? ` (+${lastHit.bonusPct}%)` : ''}
          </span>
        )}
        {striking && <span className="cds-slash-fx is-crimson" aria-hidden="true" />}
      </div>

      <div className="wraid-action-row">
        <Button
          className={`flex-1 ${remaining > 0 ? 'btn-luminous is-crimson' : ''}`}
          disabled={remaining <= 0 || striking}
          onClick={strikeBoss}
        >
          <Swords size={15} />
          {remaining > 0 ? `Assaut de raid (${remaining} rest.)` : 'Essais du jour épuisés'}
        </Button>
        {lastHit && (
          <span className="wraid-last-hit">
            <Flame size={13} />
            {lastHit.dmg.toLocaleString('fr-FR')}
          </span>
        )}
      </div>

      <div className="wraid-chests-grid">
        {WEEKLY_RAID_CHESTS.map((chest) => {
          const unlocked = raid.totalDamage >= chest.threshold;
          const claimed = raid.claimedChestIds.includes(chest.id);
          return (
            <article
              key={chest.id}
              className={`wraid-chest-card ${claimed ? 'is-claimed' : unlocked ? 'is-ready is-shimmer' : ''}`}
            >
              <em className="wrc-kanji" aria-hidden="true">{claimed ? '済' : chest.kanji}</em>
              <div className="wrc-meta">
                <strong>{chest.label}</strong>
                <small>
                  {chest.threshold.toLocaleString('fr-FR')} dég. · {chest.gems} gem.
                  {chest.rareScrolls > 0 ? ' · 1 rare' : chest.scrolls > 0 ? ` · ${chest.scrolls} parch.` : ''}
                </small>
              </div>
              <Button
                size="sm"
                variant={claimed ? 'ghost' : unlocked ? 'default' : 'outline'}
                disabled={!unlocked || claimed || busy}
                onClick={() => void claimChest(chest)}
              >
                {claimed ? <Check size={14} /> : !unlocked ? <ShieldAlert size={13} /> : null}
                {claimed ? 'Ouvert' : unlocked ? 'Ouvrir' : `${Math.min(99, Math.floor((raid.totalDamage / chest.threshold) * 100))}%`}
              </Button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
