import { useState } from 'react';
import { Check, Shield, Sparkles, Swords } from 'lucide-react';
import fiveShadowsBannerAsset from "@/src/assets/images/five_shadows_banner_1798921828321.jpg.asset.json";
const fiveShadowsBanner = fiveShadowsBannerAsset.url;
import bossSusanooWarlordAsset from "@/src/assets/images/boss_susanoo_warlord_1798919352312.jpg.asset.json";
const bossSusanooWarlord = bossSusanooWarlordAsset.url;
import bossCrimsonKitsuneAsset from "@/src/assets/images/boss_crimson_kitsune_1798919352978.jpg.asset.json";
const bossCrimsonKitsune = bossCrimsonKitsuneAsset.url;
import enemyBossArtAsset from "@/src/assets/images/enemy_boss_1798824731282.jpg.asset.json";
const enemyBossArt = enemyBossArtAsset.url;
import enemyGoldenArtAsset from "@/src/assets/images/enemy_golden_1798824733427.jpg.asset.json";
const enemyGoldenArt = enemyGoldenArtAsset.url;
import enemyShadowArtAsset from "@/src/assets/images/enemy_shadow_1798824733757.jpg.asset.json";
const enemyShadowArt = enemyShadowArtAsset.url;
import { Button } from '@/src/components/ui/button';
import type { Ninja } from '@/src/lib/game';
import {
  getDailyShadowBoss,
  getShadowEffectivePower,
  saveFiveShadowsProgress,
  type FiveShadowsProgress,
} from '@/src/lib/five-shadows';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import { UltimateCutIn } from './combat-effects';
import { ninjaPortraits } from './ninja-portrait';

const BOSS_ART_BY_TONE: Record<string, string> = {
  gold: enemyGoldenArt,
  crimson: bossCrimsonKitsune,
  azure: bossSusanooWarlord,
  jade: enemyBossArt,
  violet: enemyShadowArt,
};

export function FiveShadowsPanel({
  team,
  teamPower,
  progress,
  onProgressChange,
  act,
  busy,
  notify,
  onSound,
}: {
  team: Ninja[];
  teamPower: number;
  progress: FiveShadowsProgress;
  onProgressChange: (next: FiveShadowsProgress) => void;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (msg: string) => void;
  onSound: (kind: 'victory' | 'ui') => void;
}) {
  const { boss, nextBoss } = getDailyShadowBoss(progress.dayKey);
  const { effectivePower, hasWeaknessBonus } = getShadowEffectivePower(
    teamPower,
    team.map((n) => n.element),
    boss
  );
  const [fightingTier, setFightingTier] = useState<number | null>(null);
  const [comboPop, setComboPop] = useState<{ id: number; text: string } | null>(null);
  const [cutIn, setCutIn] = useState<{
    id: number;
    name: string;
    portraitSrc?: string;
    technique: string;
    kanji: string;
    isUR?: boolean;
  } | null>(null);

  const bossArt = BOSS_ART_BY_TONE[boss.tone] ?? bossSusanooWarlord;

  const handleChallenge = async (tier: 1 | 2 | 3) => {
    if (busy || fightingTier !== null || progress.claimedTiers.includes(tier)) return;
    const tierDef = boss.tiers.find((t) => t.tier === tier);
    if (!tierDef) return;
    if (effectivePower < tierDef.requiredPower) {
      notify(
        `Puissance insuffisante (${effectivePower.toLocaleString('fr-FR')} / ${tierDef.requiredPower.toLocaleString('fr-FR')}).`
      );
      return;
    }

    setFightingTier(tier);
    const striker = team.find((n) => n.element === boss.weakness) ?? team[0];
    const isUR = striker?.rarity === 'UR';
    setCutIn({
      id: Date.now(),
      name: striker?.name ?? 'Escouade',
      ...(striker ? { portraitSrc: ninjaPortraits[striker.portrait] } : {}),
      technique: hasWeaknessBonus ? `CONTRE ${boss.weakness.toUpperCase()}` : `FRAPPE DU SOMMET`,
      kanji: boss.kanji,
      ...(isUR ? { isUR: true } : {}),
    });
    window.setTimeout(() => setCutIn(null), isUR ? 980 : 720);

    await new Promise((r) => window.setTimeout(r, 560));
    const res = await act({ type: 'five-shadows-claim', bossId: boss.id, tier });
    if (res) {
      const next: FiveShadowsProgress = {
        ...progress,
        claimedTiers: [...progress.claimedTiers, tier],
        totalCleared: progress.totalCleared + 1,
      };
      onProgressChange(next);
      saveFiveShadowsProgress(next);
      setComboPop({ id: Date.now(), text: hasWeaknessBonus ? `COMBO +35 % !` : `PALIER ${tier} VAINCU !` });
      window.setTimeout(() => setComboPop(null), 820);
      onSound('victory');
      if (res.message) notify(res.message);
    }
    setFightingTier(null);
  };

  return (
    <section
      className={`five-shadows-panel is-luminous tone-${boss.tone}`}
      aria-label="Boss quotidiens des 5 Ombres"
    >
      {cutIn && (
        <UltimateCutIn
          key={`fs-cutin-${cutIn.id}`}
          {...(cutIn.portraitSrc ? { portraitSrc: cutIn.portraitSrc } : {})}
          name={cutIn.name}
          technique={cutIn.technique}
          kanji={cutIn.kanji}
          variant="ultimate"
          {...(cutIn.isUR ? { isUR: true } : {})}
        />
      )}

      <div className="panel-art-banner is-gold">
        <img src={fiveShadowsBanner} alt="Sommet des Cinq Ombres" loading="eager" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">
            <Swords size={11} className="inline mr-1" /> Sommet des Cinq Ombres
          </span>
          <strong>{boss.name} · {boss.title}</strong>
        </div>
        <div className="banner-timer-corner">
          <span>{progress.claimedTiers.length}/3 vaincus</span>
        </div>
      </div>

      <div className={`challenge-duel-stage is-shadows ${fightingTier !== null ? 'is-striking' : ''}`}>
        <div className={`cds-portrait is-boss ${fightingTier !== null ? 'is-hit-shake' : ''}`}>
          <img src={bossArt} alt={boss.name} />
          <span className="cds-kanji" aria-hidden="true">{boss.kanji}</span>
        </div>
        <div className="cds-info">
          <small className="cds-meta">
            {boss.modifier}
          </small>
          <strong className="cds-name">Force {effectivePower.toLocaleString('fr-FR')}</strong>
          <small className={`cds-meta ${hasWeaknessBonus ? 'text-success font-semibold' : ''}`}>
            {hasWeaknessBonus ? `Bonus ${boss.weakness} +35 % actif` : `Faiblesse : ${boss.weakness}`}
          </small>
        </div>
        {comboPop && (
          <span key={comboPop.id} className="cds-hit-pop tone-win">
            {comboPop.text}
          </span>
        )}
        {fightingTier !== null && <span className="cds-slash-fx" aria-hidden="true" />}
      </div>

      <div className="fs-tiers">
        {boss.tiers.map((t) => {
          const cleared = progress.claimedTiers.includes(t.tier);
          const canBeat = effectivePower >= t.requiredPower;
          return (
            <div
              key={t.tier}
              className={`fs-tier-card ${cleared ? 'is-done' : canBeat ? 'is-ready is-shimmer' : ''}`}
            >
              <div className="fs-tier-top">
                <strong>
                  Palier {t.tier} · {t.label}
                </strong>
                <span>{t.requiredPower.toLocaleString('fr-FR')}</span>
              </div>
              <div className="fs-rewards">
                <span>+{t.gems} gem.</span>
                <span>+{t.gold.toLocaleString('fr-FR')} ryō</span>
                <span>+{t.chakra} ch.</span>
                <span>+{t.medals} méd.</span>
              </div>
              <Button
                size="sm"
                className={canBeat && !cleared ? 'btn-luminous is-gold' : ''}
                variant={cleared ? 'outline' : canBeat ? 'default' : 'outline'}
                disabled={busy || fightingTier !== null || cleared || !canBeat}
                onClick={() => void handleChallenge(t.tier)}
              >
                {cleared ? (
                  <>
                    <Check size={13} />
                    Vaincu
                  </>
                ) : canBeat ? (
                  <>
                    <Sparkles size={13} />
                    {fightingTier === t.tier ? 'Duel…' : 'Affronter'}
                  </>
                ) : (
                  <>
                    <Shield size={13} />
                    Verrouillé
                  </>
                )}
              </Button>
            </div>
          );
        })}
      </div>

      <div className="fs-footer">
        <span>
          Demain : <strong>{nextBoss.kanji} {nextBoss.name}</strong>
        </span>
        <span>Total : {progress.totalCleared}</span>
      </div>
    </section>
  );
}
