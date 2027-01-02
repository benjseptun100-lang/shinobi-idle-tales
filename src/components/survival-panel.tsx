import { useMemo, useState } from 'react';
import { Coins, Flame, Infinity as InfinityIcon, Shield, Swords, Trophy } from 'lucide-react';
import survivalBannerAsset from "@/src/assets/images/survival_arena_banner_1798921468038.jpg.asset.json";
const survivalBanner = survivalBannerAsset.url;
import bossCrimsonKitsuneAsset from "@/src/assets/images/boss_crimson_kitsune_1798919352978.jpg.asset.json";
const bossCrimsonKitsune = bossCrimsonKitsuneAsset.url;
import enemyGoldenArtAsset from "@/src/assets/images/enemy_golden_1798824733427.jpg.asset.json";
const enemyGoldenArt = enemyGoldenArtAsset.url;
import enemyShadowArtAsset from "@/src/assets/images/enemy_shadow_1798824733757.jpg.asset.json";
const enemyShadowArt = enemyShadowArtAsset.url;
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
  const [waveBurst, setWaveBurst] = useState<'none' | 'win' | 'loss'>('none');

  const waveInfo = useMemo(() => getSurvivalWaveInfo(runWave), [runWave]);
  const chance = useMemo(
    () => computeSurvivalWinChance(team, teamPower, waveInfo),
    [team, teamPower, waveInfo]
  );
  const cashout = useMemo(() => computeSurvivalCashout(clearedInRun), [clearedInRun]);
  const pct = Math.min(100, Math.round(chance.ratio * 100));
  const waveArt = waveInfo.isBoss ? bossCrimsonKitsune : waveInfo.wave % 2 === 0 ? enemyGoldenArt : enemyShadowArt;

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
      setWaveBurst('win');
      window.setTimeout(() => setWaveBurst('none'), 520);
      setLastOutcome({
        won: true,
        text: `Vague ${waveInfo.wave} franchie · ×${nextMult.toFixed(2)}`,
      });
      commitBest(nextCleared, nextMult);
      onSound?.(waveInfo.isBoss ? 'victory' : 'skill');
      notify(`Vague ${waveInfo.wave} franchie · butin ×${nextMult.toFixed(2)} !`);
    } else {
      setWaveBurst('loss');
      window.setTimeout(() => setWaveBurst('none'), 520);
      onSound?.('hurt');
      if (clearedInRun > 0) {
        const res = await act({ type: 'survival-claim', waves: clearedInRun });
        setLastOutcome({
          won: false,
          text: `Série arrêtée · ${clearedInRun} vague(s) sécurisée(s)`,
        });
        if (res?.message) notify(res.message);
        setClearedInRun(0);
        setRunWave(1);
      } else {
        setLastOutcome({
          won: false,
          text: `Force insuffisante (${chance.effectivePower.toLocaleString('fr-FR')} / ${waveInfo.requiredPower.toLocaleString('fr-FR')})`,
        });
        notify('Renforcez votre équipe ou exploitez la faiblesse.');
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
      description: 'Votre série s’achève avec son multiplicateur intégral.',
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
    <section className="survival-panel is-luminous" aria-label="Mode survie infini par vagues">
      <div className="panel-art-banner is-cyan">
        <img src={survivalBanner} alt="Arène de survie" loading="eager" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">
            <InfinityIcon size={11} className="inline mr-1" /> Épreuve sans fin
          </span>
          <strong>Survie Infinie</strong>
        </div>
        <div className="banner-timer-corner">
          <Trophy size={12} />
          <span>V.{progress.bestWave} · ×{progress.bestMultiplier.toFixed(2)}</span>
        </div>
      </div>

      <div
        className={`survival-wave-card ${waveInfo.isBoss ? 'is-boss' : ''} ${clearedInRun >= 3 ? 'is-streak-hot' : ''} ${waveBurst !== 'none' ? `burst-${waveBurst}` : ''}`}
      >
        <div className="challenge-duel-stage is-survival">
          <div className={`cds-portrait ${waveInfo.isBoss ? 'is-boss' : ''} ${waveBurst === 'win' ? 'is-hit-shake' : ''}`}>
            <img src={waveArt} alt={waveInfo.enemyName} />
            <span className="cds-kanji" aria-hidden="true">{waveInfo.kanji}</span>
          </div>
          <div className="cds-info">
            <small className="cds-meta">
              Vague {waveInfo.wave} · {waveInfo.element} (faib. {waveInfo.weakness})
            </small>
            <strong className="cds-name">{waveInfo.enemyName}</strong>
            <div className="cds-power-labels">
              <span>
                Force {chance.effectivePower.toLocaleString('fr-FR')} / {waveInfo.requiredPower.toLocaleString('fr-FR')}
                {chance.weakCount > 0 ? ` (+${chance.weakCount * 12}%)` : ''}
              </span>
              <strong className="text-primary">×{cashout.multiplier.toFixed(2)}</strong>
            </div>
            <Progress value={pct} className="h-2 mt-1.5" />
          </div>
        </div>

        <div className="sw-actions">
          <Button
            size="sm"
            className={chance.guaranteedWin ? 'btn-luminous is-cyan' : ''}
            disabled={busy}
            onClick={() => void fightNextWave()}
          >
            <Swords size={14} />
            {chance.guaranteedWin ? `Vague ${waveInfo.wave}` : `Risquer V.${waveInfo.wave}`}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={busy || clearedInRun < 1}
            onClick={() => void handleCashout()}
          >
            <Coins size={14} />
            Encaisser ({clearedInRun > 0 ? `${cashout.gems} gem. · ×${cashout.multiplier.toFixed(2)}` : '0'})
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
        <div className="survival-pot-strip is-shimmer">
          <span>Cagnotte ({clearedInRun} v.) :</span>
          <strong>
            {cashout.gold.toLocaleString('fr-FR')} ryō · {cashout.gems} gem. · {cashout.chakra} ch.
            {cashout.medals > 0 ? ` · ${cashout.medals} méd.` : ''}
          </strong>
        </div>
      )}
    </section>
  );
}
