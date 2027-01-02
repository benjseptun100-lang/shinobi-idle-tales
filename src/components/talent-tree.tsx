import { Lock, RotateCcw, Sparkles } from 'lucide-react';
import masteryTalentsBannerAsset from "@/src/assets/images/mastery_talents_banner_1798921829308.jpg.asset.json";
const masteryTalentsBanner = masteryTalentsBannerAsset.url;
import { Button } from '@/src/components/ui/button';
import type { Ninja } from '@/src/lib/game';
import {
  TALENT_RESET_GOLD_COST,
  canUnlockTalent,
  getNinjaTalentBonuses,
  getTalentPointsAvailable,
  getTalentPointsSpent,
  getTalentPointsTotal,
  getTalentRank,
  getTalentTreeForNinja,
  type TalentNodeDef,
  type TalentNodeId,
} from '@/src/lib/talents';

export function TalentTree({
  ninja,
  gold,
  busy,
  onUpgradeTalent,
  onResetTalents,
}: {
  ninja: Ninja;
  gold: number;
  busy: boolean;
  onUpgradeTalent: (nodeId: TalentNodeId) => void;
  onResetTalents: () => void;
}) {
  const tree = getTalentTreeForNinja(ninja);
  const available = getTalentPointsAvailable(ninja);
  const spent = getTalentPointsSpent(ninja);
  const total = getTalentPointsTotal(ninja);
  const bonuses = getNinjaTalentBonuses(ninja);

  const chakraT1 = tree.find((n) => n.id === 'chakra_flow')!;
  const ninT1 = tree.find((n) => n.id === 'ninjutsu_focus')!;
  const chakraT2 = tree.find((n) => n.id === 'chakra_surge')!;
  const ninT2 = tree.find((n) => n.id === 'ninjutsu_mastery')!;
  const apex = tree.find((n) => n.id === 'seal_apex')!;

  const renderNode = (node: TalentNodeDef) => {
    const rank = getTalentRank(ninja, node.id);
    const maxed = rank >= node.maxRank;
    const check = canUnlockTalent(ninja, node.id);
    const locked = !maxed && !check.ok;
    const active = rank > 0;

    return (
      <button
        key={node.id}
        type="button"
        disabled={busy || maxed || !check.ok}
        onClick={() => onUpgradeTalent(node.id)}
        className={`talent-node branch-${node.branch} ${active ? 'is-active' : ''} ${maxed ? 'is-maxed' : ''} ${locked ? 'is-locked' : ''} ${check.ok && !maxed ? 'is-ready' : ''}`}
        aria-label={`${node.name} rang ${rank} sur ${node.maxRank}${check.ok ? ' — débloquer' : ''}`}
      >
        <div className="talent-node-top">
          <span className="talent-kanji">{node.kanji}</span>
          <span className="talent-rank">
            {locked && !active ? <Lock className="w-3 h-3" /> : `${rank}/${node.maxRank}`}
          </span>
        </div>
        <strong className="talent-title">{node.name}</strong>
        <small className="talent-summary">{node.summary}</small>
        {!maxed && check.ok && (
          <span className="talent-action-hint">
            <Sparkles className="w-3 h-3" />
            Améliorer (1 pt)
          </span>
        )}
        {!maxed && !check.ok && check.reason && (
          <span className="talent-lock-reason">{check.reason}</span>
        )}
      </button>
    );
  };

  return (
    <section className="talent-tree-panel is-luminous" aria-label={`Arbre des talents de ${ninja.name}`}>
      <div className="panel-art-banner is-violet is-compact">
        <img src={masteryTalentsBanner} alt="Voie élémentaire" loading="lazy" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">Arbre des talents</span>
          <strong>Voie de {ninja.element}</strong>
        </div>
        <div className="banner-timer-corner">
          <Sparkles size={12} />
          <span>{available} pt{available > 1 ? 's' : ''} ({spent}/{total})</span>
        </div>
      </div>

      {/* Active bonus summary strip */}
      <div className="talent-bonus-strip">
        <span>+{bonuses.powerPct} % puiss.</span>
        {bonuses.jutsuPct > 0 && <span>+{bonuses.jutsuPct} % jutsu</span>}
        {bonuses.ultimatePct > 0 && <span>+{bonuses.ultimatePct} % ultime</span>}
        {bonuses.goldPct > 0 && <span>+{bonuses.goldPct} % ryō</span>}
        {bonuses.chakraOnWin > 0 && <span>+{bonuses.chakraOnWin} chakra/victoire</span>}
      </div>

      {/* Branching 3-tier tree */}
      <div className="talent-graph">
        <div className="talent-tier">
          {renderNode(chakraT1)}
          {renderNode(ninT1)}
        </div>
        <div className="talent-connectors" aria-hidden="true">
          <i className={getTalentRank(ninja, 'chakra_flow') > 0 ? 'lit' : ''} />
          <i className={getTalentRank(ninja, 'ninjutsu_focus') > 0 ? 'lit' : ''} />
        </div>
        <div className="talent-tier">
          {renderNode(chakraT2)}
          {renderNode(ninT2)}
        </div>
        <div className="talent-connectors converging" aria-hidden="true">
          <i className={spent >= 3 ? 'lit' : ''} />
        </div>
        <div className="talent-tier tier-apex">{renderNode(apex)}</div>
      </div>

      <div className="talent-footer">
        <small>1 pt tous les 3 niveaux · +1 pt par éveil · bonus SSR/UR</small>
        {spent > 0 && (
          <Button
            size="sm"
            variant="ghost"
            disabled={busy || gold < TALENT_RESET_GOLD_COST}
            onClick={onResetTalents}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser ({TALENT_RESET_GOLD_COST} ryō)
          </Button>
        )}
      </div>
    </section>
  );
}
