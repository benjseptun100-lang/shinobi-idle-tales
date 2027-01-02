import { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Flame, Gem, ScrollText, Shield, Sparkles, Swords } from 'lucide-react';
import shadowTowerBannerAsset from "@/src/assets/images/shadow_tower_banner_1798921468451.jpg.asset.json";
const shadowTowerBanner = shadowTowerBannerAsset.url;
import enemyShadowArtAsset from "@/src/assets/images/enemy_shadow_1798824733757.jpg.asset.json";
const enemyShadowArt = enemyShadowArtAsset.url;
import enemyRenegadeArtAsset from "@/src/assets/images/enemy_renegade_1798824732900.jpg.asset.json";
const enemyRenegadeArt = enemyRenegadeArtAsset.url;
import enemyBossArtAsset from "@/src/assets/images/enemy_boss_1798824731282.jpg.asset.json";
const enemyBossArt = enemyBossArtAsset.url;
import bossSusanooWarlordAsset from "@/src/assets/images/boss_susanoo_warlord_1798919352312.jpg.asset.json";
const bossSusanooWarlord = bossSusanooWarlordAsset.url;
import { Button } from '@/src/components/ui/button';
import { Progress } from '@/src/components/ui/progress';
import type { Ninja } from '@/src/lib/game';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import {
  SHADOW_TOWER_FLOORS,
  buildDailyTower,
  formatCountdown,
  getTodayKey,
  loadShadowTowerProgress,
  msUntilLocalMidnight,
  saveShadowTowerProgress,
} from '@/src/lib/shadow-tower';
import type { ScrollRevealPayload, ScrollRewardLine } from './scroll-reveal';

function getTowerGuardianArt(floor: number): string {
  if (floor >= 10) return bossSusanooWarlord;
  if (floor % 5 === 0) return enemyBossArt;
  return floor % 2 === 0 ? enemyShadowArt : enemyRenegadeArt;
}

export function ShadowTowerPanel({
  team,
  teamPower,
  act,
  busy,
  notify,
  onSound,
  onScrollReveal,
}: {
  team: Ninja[];
  teamPower: number;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (message: string) => void;
  onSound?: (kind: 'victory' | 'hurt' | 'attack' | 'ui') => void;
  onScrollReveal?: (payload: ScrollRevealPayload) => void;
}) {
  const [progress, setProgress] = useState(() => loadShadowTowerProgress());
  const [resetIn, setResetIn] = useState(() => msUntilLocalMidnight());
  const [fighting, setFighting] = useState(false);
  const [flash, setFlash] = useState<'none' | 'win' | 'lose'>('none');
  const [hitPopup, setHitPopup] = useState<{ id: number; text: string; tone: 'win' | 'lose' } | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      const today = getTodayKey();
      setProgress((prev) => {
        if (prev.dayKey !== today) {
          const fresh = { dayKey: today, clearedFloor: 0 };
          saveShadowTowerProgress(fresh);
          return fresh;
        }
        return prev;
      });
      setResetIn(msUntilLocalMidnight());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const floors = useMemo(() => buildDailyTower(progress.dayKey), [progress.dayKey]);
  const nextFloor = floors[progress.clearedFloor] ?? null;
  const allCleared = progress.clearedFloor >= SHADOW_TOWER_FLOORS;
  const baseNeed = Math.max(900, Math.round(teamPower * 0.88));
  const neededPower = nextFloor ? Math.round(baseNeed * nextFloor.powerFactor) : 0;
  const hasCounter = nextFloor ? team.some((n) => n.element === nextFloor.element) : false;
  const effectivePower = Math.round(teamPower * (hasCounter ? 1.15 : 1));
  const canWin = nextFloor ? effectivePower >= neededPower : false;
  const powerRatioPct = neededPower > 0 ? Math.min(100, Math.round((effectivePower / neededPower) * 100)) : 100;

  async function challengeFloor() {
    if (!nextFloor || fighting || busy) return;
    setFighting(true);
    onSound?.('attack');

    await new Promise((r) => window.setTimeout(r, 480));

    if (!canWin) {
      setFlash('lose');
      setHitPopup({ id: Date.now(), text: 'Repoussé !', tone: 'lose' });
      onSound?.('hurt');
      notify(`Étage ${nextFloor.floor} trop coriace : ajoutez un ninja ${nextFloor.element}.`);
      setTimeout(() => {
        setFlash('none');
        setHitPopup(null);
      }, 720);
      setFighting(false);
      return;
    }

    const res = await act({
      type: 'shadow-tower-claim',
      floor: nextFloor.floor,
      dayKey: progress.dayKey,
    });

    if (res) {
      const updated = { dayKey: progress.dayKey, clearedFloor: nextFloor.floor };
      setProgress(updated);
      saveShadowTowerProgress(updated);
      setFlash('win');
      setHitPopup({
        id: Date.now(),
        text: hasCounter ? `SCÈLÉ ! +15 %` : `VICTOIRE !`,
        tone: 'win',
      });
      onSound?.('victory');
      notify(res.message || `Étage ${nextFloor.floor} vaincu !`);

      if (nextFloor.milestone && onScrollReveal) {
        const rewards: ScrollRewardLine[] = [
          { label: 'Ryō', value: `+${nextFloor.gold.toLocaleString('fr-FR')}`, tone: 'gold' },
          { label: 'Chakra', value: `+${nextFloor.chakra}`, tone: 'chakra' },
          { label: 'Expérience', value: `+${nextFloor.xp} XP`, tone: 'success' },
        ];
        if (nextFloor.gems > 0) rewards.push({ label: 'Gemmes', value: `+${nextFloor.gems}`, tone: 'chakra' });
        if (nextFloor.scroll > 0) rewards.push({ label: 'Parchemin sagesse', value: `+${nextFloor.scroll}`, tone: 'gold' });
        if (nextFloor.rareScroll > 0) rewards.push({ label: 'Parchemin rare', value: `+${nextFloor.rareScroll}`, tone: 'gold' });
        onScrollReveal({
          id: Date.now(),
          kanji: nextFloor.floor === 10 ? '覇' : '塔',
          eyebrow: 'Tour des Ombres · Palier quotidien',
          title: nextFloor.floor === 10 ? 'Tour Vaincue !' : `Palier ${nextFloor.floor} Scellé`,
          description: `Le gardien ${nextFloor.guardian} s'incline devant votre escouade.`,
          accent: nextFloor.floor === 10 ? 'epic' : 'gold',
          rewards,
          actionLabel: nextFloor.floor === 10 ? 'Légendaire !' : 'Continuer l’ascension',
        });
      }
      setTimeout(() => {
        setFlash('none');
        setHitPopup(null);
      }, 780);
    } else {
      notify('Action non confirmée. Réessayez.');
    }
    setFighting(false);
  }

  return (
    <section
      className={`shadow-tower-panel is-luminous ${flash !== 'none' ? `tower-flash-${flash}` : ''}`}
      aria-label="Tour des Ombres quotidienne"
    >
      <div className="panel-art-banner is-violet">
        <img src={shadowTowerBanner} alt="Tour des Ombres" loading="eager" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">Défi quotidien · {progress.clearedFloor}/{SHADOW_TOWER_FLOORS}</span>
          <strong>Tour des Ombres</strong>
        </div>
        <div className="banner-timer-corner">
          <Clock size={12} />
          <span>{formatCountdown(resetIn)}</span>
        </div>
      </div>

      <div className="tower-progress-wrap">
        <div className="tower-progress-label">
          <span>Ascension du jour</span>
          <strong>{progress.clearedFloor}/{SHADOW_TOWER_FLOORS} étages</strong>
        </div>
        <Progress value={(progress.clearedFloor / SHADOW_TOWER_FLOORS) * 100} />
        <div className="tower-steps" aria-hidden="true">
          {floors.map((f) => {
            const done = f.floor <= progress.clearedFloor;
            const current = f.floor === progress.clearedFloor + 1;
            return (
              <span
                key={f.floor}
                className={`tower-step ${done ? 'done' : current ? 'current' : ''} ${f.milestone ? 'milestone' : ''}`}
                title={`${f.title} · ${f.guardian}`}
              >
                {f.floor}
              </span>
            );
          })}
        </div>
      </div>

      {allCleared ? (
        <div className="tower-complete is-glow-success">
          <Check size={20} />
          <div>
            <strong>Ascension terminée</strong>
            <small>Nouveaux gardiens à minuit.</small>
          </div>
        </div>
      ) : nextFloor ? (
        <div className={`tower-encounter ${fighting ? 'is-striking' : ''} ${nextFloor.milestone ? 'is-milestone-floor' : ''}`}>
          <div className="challenge-duel-stage is-tower">
            <div className={`cds-portrait ${nextFloor.milestone ? 'is-boss' : ''} ${fighting ? 'is-hit-shake' : ''}`}>
              <img src={getTowerGuardianArt(nextFloor.floor)} alt={nextFloor.guardian} />
              <span className="cds-kanji" aria-hidden="true">{nextFloor.kanji}</span>
            </div>
            <div className="cds-info">
              <small className="cds-meta">
                {nextFloor.title} · {nextFloor.element}
                {nextFloor.milestone ? ' · Gardien majeur' : ''}
              </small>
              <strong className="cds-name">{nextFloor.guardian}</strong>
              <div className="cds-power-meter">
                <div className="cds-power-labels">
                  <span>
                    <Shield size={11} className="inline mr-1" />
                    Force {effectivePower.toLocaleString('fr-FR')} / {neededPower.toLocaleString('fr-FR')}
                  </span>
                  <strong className={canWin ? 'text-success' : 'text-destructive'}>
                    {powerRatioPct}%{hasCounter ? ' · +15 %' : ''}
                  </strong>
                </div>
                <div className="cds-meter-track">
                  <i
                    className={canWin ? 'is-ready' : 'is-risky'}
                    style={{ width: `${powerRatioPct}%` }}
                  />
                </div>
              </div>
            </div>
            {hitPopup && (
              <span key={hitPopup.id} className={`cds-hit-pop tone-${hitPopup.tone}`}>
                {hitPopup.text}
              </span>
            )}
            {fighting && <span className="cds-slash-fx" aria-hidden="true" />}
          </div>

          <div className="tower-rewards">
            <span>{nextFloor.gold.toLocaleString('fr-FR')} ryō</span>
            <span><Flame size={11} /> +{nextFloor.chakra}</span>
            <span>+{nextFloor.xp} XP</span>
            {nextFloor.gems > 0 ? <span><Gem size={11} /> +{nextFloor.gems}</span> : null}
            {nextFloor.scroll > 0 ? <span><ScrollText size={11} /> +{nextFloor.scroll} sag.</span> : null}
            {nextFloor.rareScroll > 0 ? <span><Sparkles size={11} /> +{nextFloor.rareScroll} rare</span> : null}
          </div>

          <Button
            className={`tower-fight-btn ${canWin ? 'btn-luminous' : ''}`}
            disabled={busy || fighting}
            onClick={() => void challengeFloor()}
          >
            <Swords size={15} />
            {fighting
              ? 'Assaut en cours…'
              : canWin
                ? `Défier l’étage ${nextFloor.floor}`
                : 'Tenter malgré le risque'}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
