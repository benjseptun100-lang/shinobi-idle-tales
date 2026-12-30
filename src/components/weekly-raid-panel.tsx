import { useMemo, useState } from 'react';
import { Check, Flame, ShieldAlert, Swords, Trophy } from 'lucide-react';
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
  const [lastHit, setLastHit] = useState<{ dmg: number; bonusPct: number } | null>(null);
  const boss = useMemo(() => getWeeklyRaidBoss(), []);
  const remaining = Math.max(0, MAX_DAILY_RAID_ATTEMPTS - raid.attemptsUsed);
  const maxThreshold = WEEKLY_RAID_CHESTS[WEEKLY_RAID_CHESTS.length - 1]?.threshold ?? 420_000;
  const pct = Math.min(100, Math.round((raid.totalDamage / maxThreshold) * 100));

  const strikeBoss = () => {
    if (remaining <= 0) return;
    const hit = computeRaidStrikeDamage(team, teamPower, boss);
    const next: WeeklyRaidProgress = {
      ...raid,
      totalDamage: raid.totalDamage + hit.damage,
      bestHit: Math.max(raid.bestHit, hit.damage),
      attemptsUsed: raid.attemptsUsed + 1,
    };
    saveWeeklyRaid(next);
    onRaidChange(next);
    setLastHit({ dmg: hit.damage, bonusPct: hit.weaknessBonusPct });
    onSound?.(hit.weaknessBonusPct > 0 ? 'ultimate' : 'attack');
    notify(
      `Assaut hebdo : ${hit.damage.toLocaleString('fr-FR')} dégâts${hit.weaknessBonusPct > 0 ? ` (+${hit.weaknessBonusPct} % faiblesse !)` : ''} !`
    );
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
        eyebrow: `Raid hebdomadaire · ${chest.threshold.toLocaleString('fr-FR')} dég.`,
        title: chest.label,
        description: `Votre escouade perce les défenses de ${boss.name} et ouvre un trésor scellé.`,
        accent: chest.rareScrolls > 0 ? 'epic' : 'gold',
        rewards: lines,
        actionLabel: 'Excellent',
      });
    }
  };

  return (
    <section className="weekly-raid-panel" aria-label="Boss hebdomadaire et coffres de raid">
      <div className="wraid-head">
        <div className="wraid-boss-sigil" aria-hidden="true">
          {boss.kanji}
        </div>
        <div className="wraid-boss-meta">
          <span className="eyebrow">
            Boss hebdomadaire · Sem. {raid.weekKey.split('-W')[1] ?? raid.weekKey}
          </span>
          <h2>{boss.name}</h2>
          <p>
            {boss.title} · Faible face à <strong>{boss.weakness}</strong> (+20 % par shinobi)
          </p>
        </div>
        <div className="wraid-attempts">
          <strong>{remaining}/{MAX_DAILY_RAID_ATTEMPTS}</strong>
          <small>essais aujourd’hui</small>
        </div>
      </div>

      <div className="wraid-damage-block">
        <div className="wraid-damage-line">
          <span>
            <Trophy size={13} className="inline mr-1 text-primary" />
            Dégâts cumulés : <strong>{raid.totalDamage.toLocaleString('fr-FR')}</strong> /{' '}
            {maxThreshold.toLocaleString('fr-FR')}
          </span>
          {raid.bestHit > 0 && (
            <small>Record : {raid.bestHit.toLocaleString('fr-FR')}</small>
          )}
        </div>
        <div className="wraid-progress-track">
          <i style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="wraid-action-row">
        <Button
          className="flex-1"
          disabled={remaining <= 0}
          onClick={strikeBoss}
        >
          <Swords size={15} />
          {remaining > 0 ? `Assaut de raid (${remaining} rest.)` : 'Essais du jour épuisés'}
        </Button>
        {lastHit && (
          <span className="wraid-last-hit">
            <Flame size={13} />
            {lastHit.dmg.toLocaleString('fr-FR')}
            {lastHit.bonusPct > 0 ? ` (+${lastHit.bonusPct}%)` : ''}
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
              className={`wraid-chest-card ${claimed ? 'is-claimed' : unlocked ? 'is-ready' : ''}`}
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
