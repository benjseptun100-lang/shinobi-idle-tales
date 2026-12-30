import { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Flame, Gem, ScrollText, Shield, Sparkles, Swords } from 'lucide-react';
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

  async function challengeFloor() {
    if (!nextFloor || fighting || busy) return;
    setFighting(true);
    onSound?.('attack');

    await new Promise((r) => window.setTimeout(r, 420));

    if (!canWin) {
      setFlash('lose');
      onSound?.('hurt');
      notify(`Étage ${nextFloor.floor} trop coriace : renforcez votre équipe ou ajoutez un ninja ${nextFloor.element}.`);
      setTimeout(() => setFlash('none'), 520);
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
      setTimeout(() => setFlash('none'), 650);
    } else {
      notify('Action non confirmée. Réessayez.');
    }
    setFighting(false);
  }

  return (
    <section
      className={`shadow-tower-panel ${flash !== 'none' ? `tower-flash-${flash}` : ''}`}
      aria-label="Tour des Ombres quotidienne"
    >
      <div className="tower-header">
        <div>
          <span className="eyebrow">Défi quotidien</span>
          <h3>Tour des Ombres</h3>
        </div>
        <div className="tower-timer">
          <Clock size={13} />
          <span>{formatCountdown(resetIn)}</span>
        </div>
      </div>

      <div className="tower-progress-wrap">
        <div className="tower-progress-label">
          <span>Progression du jour</span>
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
        <div className="tower-complete">
          <Check size={20} />
          <div>
            <strong>Ascension du jour terminée !</strong>
            <small>De nouveaux gardiens apparaîtront à minuit.</small>
          </div>
        </div>
      ) : nextFloor ? (
        <div className="tower-encounter">
          <div className="tower-guardian">
            <span className="tower-kanji" aria-hidden="true">{nextFloor.kanji}</span>
            <div>
              <small>
                {nextFloor.title} · Affinité {nextFloor.element}
                {nextFloor.milestone ? ' · Récompense majeure' : ''}
              </small>
              <strong>{nextFloor.guardian}</strong>
              <span className="tower-power-line">
                <Shield size={12} />
                Requis : {neededPower.toLocaleString('fr-FR')} · Votre force :{' '}
                {effectivePower.toLocaleString('fr-FR')}
                {hasCounter ? ' (+15 % résonance)' : ''}
              </span>
            </div>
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
            className="tower-fight-btn"
            disabled={busy || fighting}
            onClick={() => void challengeFloor()}
          >
            <Swords size={15} />
            {fighting
              ? 'Duel en cours…'
              : canWin
                ? `Défier l’étage ${nextFloor.floor}`
                : 'Tenter malgré le risque'}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
