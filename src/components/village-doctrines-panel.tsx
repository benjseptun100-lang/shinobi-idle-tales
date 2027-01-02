import { useMemo } from 'react';
import { ArrowUp, Check, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import villageDoctrinesBannerAsset from "@/src/assets/images/village_doctrines_banner_1798922276326.jpg.asset.json";
const villageDoctrinesBanner = villageDoctrinesBannerAsset.url;
import { Button } from '@/src/components/ui/button';
import { Progress } from '@/src/components/ui/progress';
import type { GameState } from '@/src/lib/game';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import type { SoundKind } from '@/src/lib/game-sound';
import {
  DOCTRINE_BRANCHES,
  DOCTRINE_MAX_RANK,
  VILLAGE_DOCTRINES,
  computeDoctrineBonuses,
  getDoctrineUpgradeCost,
  saveVillageDoctrines,
  type DoctrineId,
  type VillageDoctrinesState,
} from '@/src/lib/village-doctrines';

export function VillageDoctrinesPanel({
  state,
  doctrines,
  onDoctrinesChange,
  act,
  busy,
  notify,
  onSound,
}: {
  state: GameState;
  doctrines: VillageDoctrinesState;
  onDoctrinesChange: (next: VillageDoctrinesState) => void;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (message: string) => void;
  onSound?: (kind: SoundKind) => void;
}) {
  const bonuses = useMemo(() => computeDoctrineBonuses(doctrines), [doctrines]);

  const handleUpgrade = async (doctrineId: DoctrineId) => {
    const rank = doctrines[doctrineId] ?? 0;
    if (rank >= DOCTRINE_MAX_RANK || busy) return;
    const res = await act({ type: 'doctrine-upgrade', doctrineId, currentRank: rank });
    if (!res) return;
    if (res.message.includes('élevée')) {
      const next: VillageDoctrinesState = {
        ...doctrines,
        [doctrineId]: Math.min(DOCTRINE_MAX_RANK, rank + 1),
      };
      onDoctrinesChange(next);
      saveVillageDoctrines(next);
      onSound?.('upgrade');
    } else {
      onSound?.('hurt');
    }
    if (res.message) notify(res.message);
  };

  return (
    <section className="doctrines-panel" aria-label="Arbre de doctrines tactiques du village">
      <div className="panel-art-banner is-emerald">
        <img src={villageDoctrinesBanner} alt="" className="panel-art-banner-img" aria-hidden="true" />
        <div className="panel-art-banner-scrim" aria-hidden="true" />
        <div className="panel-art-banner-content">
          <div>
            <span className="eyebrow">
              <ShieldCheck size={12} /> Conseil du village
            </span>
            <h2>Doctrines tactiques</h2>
            <p className="panel-art-banner-sub">
              Trois branches permanentes pour orienter la puissance, l’économie et les jutsus du village.
            </p>
          </div>
          <div className="doctrines-total-chip">
            <Sparkles size={13} />
            <span>{bonuses.totalRanks}/{VILLAGE_DOCTRINES.length * DOCTRINE_MAX_RANK} rangs</span>
          </div>
        </div>
      </div>

      <div className="doctrines-branches">
        {DOCTRINE_BRANCHES.map((branch) => {
          const nodes = VILLAGE_DOCTRINES.filter((d) => d.branch === branch.id);
          return (
            <div key={branch.id} className={`doctrine-branch tone-${branch.tone}`}>
              <div className="doctrine-branch-head">
                <span className="doctrine-branch-kanji" aria-hidden="true">{branch.kanji}</span>
                <strong>{branch.label}</strong>
              </div>
              <div className="doctrine-nodes">
                {nodes.map((node) => {
                  const rank = doctrines[node.id] ?? 0;
                  const maxed = rank >= DOCTRINE_MAX_RANK;
                  const reqRank = node.requires ? (doctrines[node.requires] ?? 0) : 1;
                  const locked = Boolean(node.requires && reqRank < 1);
                  const cost = getDoctrineUpgradeCost(node.id, rank);
                  const canAfford =
                    !locked &&
                    !maxed &&
                    !busy &&
                    state.gold >= cost.gold &&
                    state.chakra >= cost.chakra;

                  return (
                    <article
                      key={node.id}
                      className={`doctrine-node ${locked ? 'is-locked' : ''} ${maxed ? 'is-max' : ''}`}
                    >
                      <div className="doctrine-node-top">
                        <span className="doctrine-node-kanji" aria-hidden="true">{node.kanji}</span>
                        <div>
                          <strong>{node.name}</strong>
                          <small>{node.shortEffect}</small>
                        </div>
                        <em className="doctrine-rank-badge">
                          {rank}/{DOCTRINE_MAX_RANK}
                        </em>
                      </div>
                      <Progress value={(rank / DOCTRINE_MAX_RANK) * 100} className="h-1.5" />
                      <div className="doctrine-node-foot">
                        <small>
                          {locked
                            ? 'Requis : palier précédent (rang 1)'
                            : maxed
                              ? 'Doctrine maîtrisée'
                              : `${cost.gold.toLocaleString('fr-FR')} ryō · ${cost.chakra} chakra`}
                        </small>
                        <Button
                          size="sm"
                          variant={maxed ? 'secondary' : canAfford ? 'default' : 'outline'}
                          disabled={!canAfford}
                          onClick={() => void handleUpgrade(node.id)}
                        >
                          {locked ? (
                            <>
                              <Lock size={12} /> Verrouillé
                            </>
                          ) : maxed ? (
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
            </div>
          );
        })}
      </div>
    </section>
  );
}
