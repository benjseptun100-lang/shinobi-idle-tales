import { useMemo, useState } from 'react';
import { Flame, Infinity as InfinityIcon, Shield, Swords, Trophy, Coins } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Progress } from '@/src/components/ui/progress';
import type { Ninja } from '@/src/lib/game';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import {
  computeSurvivalCashout,
  computeSurvivalWinChance,
  getSurvivalWaveInfo,
  saveSurvivalProgress,
  type SurvivalProgress,
} from '@/src/lib/survival';
import type { SoundKind } from '@/src/lib/game-sound';
import type { ScrollRevealPayload } from './scroll-reveal';

export function SurvivalPanel({
  team,
  teamPower,
  progress,
  onProgressChange,
  act,
  busy,
  notify,
  onSound,
  onScrollReveal,
}: {
  team: Ninja[];
  teamPower: number;
  progress: SurvivalProgress;
  onProgressChange: (next: SurvivalProgress) => void;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (message: string) => void;
  onSound?: (kind: SoundKind) => void;
  onScrollReveal?: (payload: ScrollRevealPayload) => void;
}) {
  const [runWave, setRunWave] = useState(1);
  const [clearedInRun, setClearedInRun] = useState(0);
  const [lastOutcome, setLastOutcome] = useState<{ won: boolean; text: string } | null>(null);

  const waveInfo = useMemo(() => getSurvivalWaveInfo(runWave), [runWave]);
  const chance = useMemo(
    () => computeSurvivalWinChance(team, teamPower, waveInfo),
    [team, teamPower, waveInfo]
  );
  const cashout = useMemo(() => computeSurvivalCashout(clearedInRun), [clearedInRun]);
  const pct = Math.min(100, Math.round(chance.ratio * 100));

  const commitBest = (waves: number, mult: number) => {
    const next: SurvivalProgress = {
      bestWave: Math.max(progress.bestWave, waves),
      bestMultiplier: Math.max(progress.bestMultiplier, mult),
      totalClears: progress.totalClears + waves,
      lastPlayedKey: new Date().toISOString().slice(0, 10),
    };
    onProgressChange(next);
    saveSurvivalProgress(next);
  };

  const fightNextWave = async () => {
    if (busy) return;
    if (chance.guaranteedWin) {
      const nextCleared = clearedInRun + 1;
      setClearedInRun(nextCleared);
      setRunWave((w) => w + 1);
      const nextMult = computeSurvivalCashout(nextCleared).multiplier;
      setLastOutcome({
        won: true,
        text: `Vague ${waveInfo.wave} vaincue ! Multiplicateur ×${nextMult.toFixed(2)}.`,
      });
      commitBest(nextCleared, nextMult);
      onSound?.(waveInfo.isBoss ? 'victory' : 'skill');
      notify(`Vague ${waveInfo.wave} franchie · butin ×${nextMult.toFixed(2)} !`);
    } else {
      // Narrow defeat: allow safe half-cashout automatically if player already cleared waves
      onSound?.('hurt');
      if (clearedInRun > 0) {
        const res = await act({ type: 'survival-claim', waves: clearedInRun });
        setLastOutcome({
          won: false,
          text: `Vague ${waveInfo.wave} trop puissante · Butin de ${clearedInRun} vague(s) sécurisé !`,
        });
        if (res?.message) notify(res.message);
        setClearedInRun(0);
        setRunWave(1);
      } else {
        setLastOutcome({
          won: false,
          text: `Puissance insuffisante (${chance.effectivePower.toLocaleString('fr-FR')} / ${waveInfo.requiredPower.toLocaleString('fr-FR')}).`,
        });
        notify('Renforcez votre équipe ou exploitez la faiblesse élémentaire.');
      }
    }
  };

  const handleCashout = async () => {
    if (busy || clearedInRun < 1) return;
    const res = await act({ type: 'survival-claim', waves: clearedInRun });
    if (!res) return;
    onSound?.('victory');
    onScrollReveal?.({
      id: Date.now(),
      kanji: '波',
      eyebrow: 'Survie infinie encaissée',
      title: `${clearedInRun} vague${clearedInRun > 1 ? 's' : ''} · ×${cashout.multiplier.toFixed(2)}`,
      description: 'Votre série s’achève en triomphe avec un multiplicateur de butin intégral.',
      accent: clearedInRun >= 5 ? 'epic' : 'gold',
      rewards: [
        { label: 'Ryō', value: `+${cashout.gold.toLocaleString('fr-FR')}`, tone: 'gold' },
        { label: 'Gemmes', value: `+${cashout.gems}`, tone: 'chakra' },
        { label: 'Chakra', value: `+${cashout.chakra}`, tone: 'success' },
      ],
      actionLabel: 'Continuer',
    });
    if (res.message) notify(res.message);
    setClearedInRun(0);
    setRunWave(1);
    setLastOutcome(null);
  };

  return (
    <section className="survival-panel" aria-label="Mode survie infini par vagues">
      <div className="survival-head">
        <div>
          <span className="eyebrow">
            <InfinityIcon size={12} /> Épreuve sans fin · Multiplicateur progressif
          </span>
          <h2>Survie Infinie</h2>
          <small>
            Enchaînez les vagues pour gonfler votre multiplicateur, puis encaissez avant la chute.
          </small>
        </div>
        <div className="survival-best-chip">
          <Trophy size={13} />
          <span>Record : V.{progress.bestWave} (×{progress.bestMultiplier.toFixed(2)})</span>
        </div>
      </div>

      <div className={`survival-wave-card ${waveInfo.isBoss ? 'is-boss' : ''}`}>
        <div className="sw-top">
          <span className="sw-kanji" aria-hidden="true">{waveInfo.kanji}</span>
          <div className="sw-info">
            <span className="eyebrow">
              Vague {waveInfo.wave} · {waveInfo.element} (faibl. {waveInfo.weakness})
            </span>
            <strong>{waveInfo.enemyName}</strong>
            <small>
              Seuil : {waveInfo.requiredPower.toLocaleString('fr-FR')} · Votre force effective :{' '}
              <strong>{chance.effectivePower.toLocaleString('fr-FR')}</strong>
              {chance.weakCount > 0 ? ` (+${chance.weakCount * 12} % faiblesse)` : ''}
            </small>
          </div>
          <div className="sw-mult-badge">
            <small>Mult.</small>
            <strong>×{cashout.multiplier.toFixed(2)}</strong>
          </div>
        </div>

        <Progress value={pct} className="h-2 mt-2" />

        <div className="sw-actions">
          <Button
            size="sm"
            disabled={busy}
            onClick={() => void fightNextWave()}
          >
            <Swords size={14} />
            {chance.guaranteedWin ? `Lancer la vague ${waveInfo.wave}` : `Tenter vague ${waveInfo.wave} (risqué)`}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={busy || clearedInRun < 1}
            onClick={() => void handleCashout()}
          >
            <Coins size={14} />
            Encaisser ({clearedInRun > 0 ? `${cashout.gems} gem. · ×${cashout.multiplier.toFixed(2)}` : '0 vague'})
          </Button>
        </div>

        {lastOutcome && (
          <div className={`sw-outcome ${lastOutcome.won ? 'is-win' : 'is-loss'}`}>
            {lastOutcome.won ? <Flame size={13} /> : <Shield size={13} />}
            <span>{lastOutcome.text}</span>
          </div>
        )}
      </div>

      {clearedInRun > 0 && (
        <div className="survival-pot-strip">
          <span>Cagnotte en jeu ({clearedInRun} vague{clearedInRun > 1 ? 's' : ''}) :</span>
          <strong>
            {cashout.gold.toLocaleString('fr-FR')} ryō · {cashout.gems} gemmes · {cashout.chakra} chakra
            {cashout.medals > 0 ? ` · ${cashout.medals} méd.` : ''}
          </strong>
        </div>
      )}
    </section>
  );
}
