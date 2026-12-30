import { useMemo } from 'react';
import { Calculator, Coins, Flame, Target } from 'lucide-react';
import { CAMPAIGN, MULTI_SUMMON_COST, upgradeCost, type GameState } from '@/src/lib/game';
import { guildIdleBonus } from '@/src/lib/rpg';
import { getPrestigeStats } from '@/src/lib/prestige';

function formatEta(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return 'Prêt';
  const totalMin = Math.ceil(hours * 60);
  if (totalMin < 1) return '< 1 min';
  if (totalMin < 60) return `~${totalMin} min`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m > 0 ? `~${h}h ${m}m` : `~${h}h`;
}

export function IncomeSimulatorCard({
  state,
  totalPower,
  captainIdlePct = 0,
  bondGoldPct = 0,
}: {
  state: GameState;
  totalPower: number;
  captainIdlePct?: number;
  bondGoldPct?: number;
}) {
  const proj = useMemo(() => {
    const prestige = getPrestigeStats(state);
    const guildMult = 1 + guildIdleBonus(state.guild?.xp ?? 0);
    const idleBonusMult = prestige.idleMultiplier * (1 + captainIdlePct / 100);
    const goldPerSec =
      (1 + (state.rpg.buildings.forge ?? 1)) *
      (1 + 0.25 * ((state.rpg.buildings.grenier ?? 1) - 1)) *
      (state.hunts?.rogues.includes('hozan') ? 1.2 : 1) *
      guildMult *
      prestige.goldMultiplier *
      idleBonusMult *
      (1 + bondGoldPct / 100);
    const chakraPerSec =
      (state.rpg.buildings.tower ?? 1) *
      (1 + 0.2 * ((state.rpg.buildings.sanctuaire ?? 1) - 1)) *
      (state.hunts?.rogues.includes('reiko') ? 1.2 : 1) *
      guildMult *
      idleBonusMult;

    const goldPerHour = Math.round(goldPerSec * 3600);
    const chakraPerHour = Math.round(chakraPerSec * 3600);

    const cheapestUpgrade = Math.min(
      ...state.ninjas.slice(0, 4).map((n) => upgradeCost(n.level))
    );
    const upgradeMissing = Math.max(0, cheapestUpgrade - state.gold);
    const upgradeEta = upgradeMissing > 0 ? upgradeMissing / Math.max(1, goldPerHour) : 0;

    const nextNode = CAMPAIGN.find((c) => c.id === (state.campaign?.progress ?? 0) + 1) ?? null;
    const nodeGap = nextNode ? Math.max(0, nextNode.need - totalPower) : 0;

    const gemsMissing = Math.max(0, MULTI_SUMMON_COST - state.gems);

    return {
      goldPerHour,
      chakraPerHour,
      cheapestUpgrade,
      upgradeEta,
      nextNode,
      nodeGap,
      gemsMissing,
    };
  }, [state, totalPower, captainIdlePct, bondGoldPct]);

  return (
    <section className="income-sim-card" aria-label="Simulateur de gains et prochain palier">
      <div className="isim-head">
        <Calculator size={14} />
        <strong>Simulateur & projections</strong>
      </div>

      <div className="isim-rates">
        <div>
          <Coins size={13} className="text-primary" />
          <strong>+{proj.goldPerHour.toLocaleString('fr-FR')}</strong>
          <small>ryō / heure</small>
        </div>
        <div>
          <Flame size={13} className="text-chakra" />
          <strong>+{proj.chakraPerHour.toLocaleString('fr-FR')}</strong>
          <small>chakra / heure</small>
        </div>
      </div>

      <div className="isim-milestones">
        <div className="isim-row">
          <span>Prochaine amélioration ({proj.cheapestUpgrade.toLocaleString('fr-FR')} ryō)</span>
          <strong>{formatEta(proj.upgradeEta)}</strong>
        </div>
        <div className="isim-row">
          <span>Tirage ×10 ({MULTI_SUMMON_COST} gem.)</span>
          <strong>
            {proj.gemsMissing === 0 ? 'Prêt !' : `−${proj.gemsMissing} gem.`}
          </strong>
        </div>
        {proj.nextNode && (
          <div className="isim-row">
            <span>
              <Target size={11} className="inline mr-1" />
              {proj.nextNode.name}
            </span>
            <strong>
              {proj.nodeGap === 0 ? 'À portée' : `−${proj.nodeGap.toLocaleString('fr-FR')} puiss.`}
            </strong>
          </div>
        )}
      </div>
    </section>
  );
}
