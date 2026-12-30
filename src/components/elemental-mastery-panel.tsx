import { useMemo } from 'react';
import { ArrowUp, Check, Flame, Sparkles } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Progress } from '@/src/components/ui/progress';
import type { ElementName, GameState } from '@/src/lib/game';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import {
  ELEMENTAL_MASTERY_TRACKS,
  MASTERY_MAX_RANK,
  computeMasteryBonuses,
  getMasteryUpgradeCost,
  saveElementalMastery,
  type ElementalMasteryState,
} from '@/src/lib/elemental-mastery';
import type { SoundKind } from '@/src/lib/game-sound';

export function ElementalMasteryPanel({
  state,
  mastery,
  onMasteryChange,
  act,
  busy,
  notify,
  onSound,
}: {
  state: GameState;
  mastery: ElementalMasteryState;
  onMasteryChange: (next: ElementalMasteryState) => void;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (message: string) => void;
  onSound?: (kind: SoundKind) => void;
}) {
  const bonuses = useMemo(() => computeMasteryBonuses(mastery), [mastery]);

  const handleUpgrade = async (element: ElementName) => {
    const rank = mastery[element] ?? 0;
    if (rank >= MASTERY_MAX_RANK || busy) return;
    const res = await act({ type: 'mastery-upgrade', element, currentRank: rank });
    if (!res) return;
    if (res.message.includes('élevée')) {
      const next: ElementalMasteryState = {
        ...mastery,
        [element]: Math.min(MASTERY_MAX_RANK, rank + 1),
      };
      onMasteryChange(next);
      saveElementalMastery(next);
      onSound?.('upgrade');
    } else {
      onSound?.('hurt');
    }
    if (res.message) notify(res.message);
  };

  return (
    <section className="mastery-panel" aria-label="Arbre de maîtrise élémentaire global du clan">
      <div className="mastery-head">
        <div>
          <span className="eyebrow">
            <Flame size={12} /> Savoir collectif du clan
          </span>
          <h2>Maîtrise Élémentaire</h2>
          <small>
            Bonus permanent appliqué à tous vos shinobis et à chaque jutsu élémentaire.
          </small>
        </div>
        <div className="mastery-total-chip">
          <Sparkles size={13} />
          <span>+{bonuses.teamPowerPct} % puissance · {bonuses.totalRanks}/{MASTERY_MAX_RANK * 5}</span>
        </div>
      </div>

      <div className="mastery-grid">
        {ELEMENTAL_MASTERY_TRACKS.map((track) => {
          const rank = mastery[track.element] ?? 0;
          const maxed = rank >= MASTERY_MAX_RANK;
          const cost = getMasteryUpgradeCost(rank);
          const canAfford = !maxed && !busy && state.chakra >= cost.chakra && state.gold >= cost.gold;
          return (
            <article key={track.element} className={`mastery-card tone-${track.color} ${maxed ? 'is-max' : ''}`}>
              <div className="mastery-top">
                <span className="mastery-kanji" aria-hidden="true">{track.kanji}</span>
                <div>
                  <strong>{track.element} · {track.name}</strong>
                  <small>
                    Rang {rank}/{MASTERY_MAX_RANK} · +{rank * track.powerPctPerRank} % puiss. / +{rank * track.jutsuPctPerRank} % jutsu
                  </small>
                </div>
              </div>
              <Progress value={(rank / MASTERY_MAX_RANK) * 100} className="h-1.5" />
              <div className="mastery-foot">
                <small>
                  {maxed
                    ? 'Voie maîtrisée à la perfection'
                    : `${cost.chakra} chakra · ${cost.gold.toLocaleString('fr-FR')} ryō`}
                </small>
                <Button
                  size="sm"
                  variant={maxed ? 'secondary' : canAfford ? 'default' : 'outline'}
                  disabled={!canAfford}
                  onClick={() => void handleUpgrade(track.element)}
                >
                  {maxed ? (
                    <>
                      <Check size={12} /> Max
                    </>
                  ) : (
                    <>
                      <ArrowUp size={12} /> Élever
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
