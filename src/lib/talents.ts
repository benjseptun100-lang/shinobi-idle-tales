import type { Ninja } from './game';

export type TalentNodeId =
  | 'chakra_flow'
  | 'chakra_surge'
  | 'ninjutsu_focus'
  | 'ninjutsu_mastery'
  | 'seal_apex';

export type TalentBranch = 'chakra' | 'ninjutsu' | 'seal';

export type TalentNodeDef = {
  id: TalentNodeId;
  branch: TalentBranch;
  tier: 1 | 2 | 3;
  name: string;
  kanji: string;
  maxRank: number;
  summary: string;
  requires?: { id: TalentNodeId; minRank: number }[];
  minTotalSpent?: number;
  perRank: {
    powerPct?: number;
    jutsuPct?: number;
    ultimatePct?: number;
    goldPct?: number;
    chakraOnWin?: number;
  };
};

export const TALENT_RESET_GOLD_COST = 100;

const ELEMENT_FOCUS_FLAVOR: Record<string, { name: string; kanji: string; masteryName: string }> = {
  Feu: { name: 'Foyer Écarlate', kanji: '炎', masteryName: 'Maîtrise Katon' },
  Foudre: { name: 'Arc Fulgurant', kanji: '雷', masteryName: 'Maîtrise Raiton' },
  Terre: { name: 'Sceau Tellurique', kanji: '岩', masteryName: 'Maîtrise Doton' },
  Vent: { name: 'Souffle Tranchant', kanji: '風', masteryName: 'Maîtrise Fūton' },
  Taijutsu: { name: 'Voie des Portes', kanji: '拳', masteryName: 'Maîtrise Taijutsu' },
};

/**
 * Returns the 5-node talent & ninjutsu mastery tree customized to the shinobi's element.
 */
export function getTalentTreeForNinja(ninja: Pick<Ninja, 'element'>): TalentNodeDef[] {
  const flavor = ELEMENT_FOCUS_FLAVOR[ninja.element] ?? {
    name: 'Affinité Élémentaire',
    kanji: '術',
    masteryName: 'Art Ninjutsu',
  };

  return [
    {
      id: 'chakra_flow',
      branch: 'chakra',
      tier: 1,
      name: 'Flux de Chakra',
      kanji: '気',
      maxRank: 3,
      summary: '+6 % puissance du shinobi par rang',
      perRank: { powerPct: 6 },
    },
    {
      id: 'ninjutsu_focus',
      branch: 'ninjutsu',
      tier: 1,
      name: flavor.name,
      kanji: flavor.kanji,
      maxRank: 3,
      summary: '+7 % puissance du shinobi par rang',
      perRank: { powerPct: 7 },
    },
    {
      id: 'chakra_surge',
      branch: 'chakra',
      tier: 2,
      name: 'Résonance Spirituelle',
      kanji: '脈',
      maxRank: 3,
      summary: '+5 % dégâts des jutsus d’équipe par rang',
      requires: [{ id: 'chakra_flow', minRank: 1 }],
      perRank: { jutsuPct: 5 },
    },
    {
      id: 'ninjutsu_mastery',
      branch: 'ninjutsu',
      tier: 2,
      name: flavor.masteryName,
      kanji: '極',
      maxRank: 2,
      summary: '+8 % puissance & +7 % dégâts ultimes par rang',
      requires: [{ id: 'ninjutsu_focus', minRank: 1 }],
      perRank: { powerPct: 8, ultimatePct: 7 },
    },
    {
      id: 'seal_apex',
      branch: 'seal',
      tier: 3,
      name: 'Sceau du Grand Maître',
      kanji: '奥',
      maxRank: 1,
      summary: '+15 % puissance, +10 % ryō et +2 chakra par victoire',
      minTotalSpent: 3,
      perRank: { powerPct: 15, goldPct: 10, chakraOnWin: 2 },
    },
  ];
}

export function getTalentPointsTotal(ninja: Pick<Ninja, 'level' | 'grade' | 'rarity'>): number {
  const fromLevel = Math.floor(Math.max(1, ninja.level) / 3);
  const fromGrade = ninja.grade ?? 0;
  const fromRarity = ninja.rarity === 'UR' ? 2 : ninja.rarity === 'SSR' ? 1 : 0;
  return Math.max(0, fromLevel + fromGrade + fromRarity);
}

export function getTalentRank(ninja: Pick<Ninja, 'talents'>, id: TalentNodeId): number {
  const val = ninja.talents?.[id] ?? 0;
  return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
}

export function getTalentPointsSpent(ninja: Pick<Ninja, 'talents'>): number {
  if (!ninja.talents) return 0;
  return Object.values(ninja.talents).reduce((sum, v) => sum + (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0), 0);
}

export function getTalentPointsAvailable(ninja: Pick<Ninja, 'level' | 'grade' | 'rarity' | 'talents'>): number {
  return Math.max(0, getTalentPointsTotal(ninja) - getTalentPointsSpent(ninja));
}

export function canUnlockTalent(
  ninja: Pick<Ninja, 'level' | 'grade' | 'rarity' | 'element' | 'talents'>,
  id: TalentNodeId
): { ok: boolean; reason?: string } {
  const tree = getTalentTreeForNinja(ninja);
  const node = tree.find((n) => n.id === id);
  if (!node) return { ok: false, reason: 'Talent inconnu.' };
  const current = getTalentRank(ninja, id);
  if (current >= node.maxRank) return { ok: false, reason: 'Maîtrise maximale atteinte.' };
  if (getTalentPointsAvailable(ninja) < 1) {
    return { ok: false, reason: 'Aucun point disponible (1 pt tous les 3 niveaux).' };
  }
  if (node.requires) {
    for (const req of node.requires) {
      if (getTalentRank(ninja, req.id) < req.minRank) {
        const reqNode = tree.find((n) => n.id === req.id);
        return {
          ok: false,
          reason: `Requiert ${reqNode?.name ?? req.id} (rang ${req.minRank}).`,
        };
      }
    }
  }
  if (node.minTotalSpent && getTalentPointsSpent(ninja) < node.minTotalSpent) {
    return {
      ok: false,
      reason: `Investissez d’abord ${node.minTotalSpent} points dans l’arbre.`,
    };
  }
  return { ok: true };
}

export function getNinjaTalentBonuses(ninja: Pick<Ninja, 'element' | 'talents'>) {
  const tree = getTalentTreeForNinja(ninja);
  let powerPct = 0;
  let jutsuPct = 0;
  let ultimatePct = 0;
  let goldPct = 0;
  let chakraOnWin = 0;
  for (const node of tree) {
    const rank = Math.min(node.maxRank, getTalentRank(ninja, node.id));
    if (rank <= 0) continue;
    powerPct += (node.perRank.powerPct ?? 0) * rank;
    jutsuPct += (node.perRank.jutsuPct ?? 0) * rank;
    ultimatePct += (node.perRank.ultimatePct ?? 0) * rank;
    goldPct += (node.perRank.goldPct ?? 0) * rank;
    chakraOnWin += (node.perRank.chakraOnWin ?? 0) * rank;
  }
  return { powerPct, jutsuPct, ultimatePct, goldPct, chakraOnWin };
}

export function getTeamTalentBonuses(team: Pick<Ninja, 'element' | 'talents'>[]) {
  let jutsuPct = 0;
  let ultimatePct = 0;
  let goldPct = 0;
  let chakraOnWin = 0;
  let totalPowerPct = 0;

  for (const n of team.slice(0, 4)) {
    const b = getNinjaTalentBonuses(n);
    totalPowerPct += b.powerPct;
    jutsuPct += b.jutsuPct;
    ultimatePct += b.ultimatePct;
    goldPct += b.goldPct;
    chakraOnWin += b.chakraOnWin;
  }

  return {
    totalPowerPct,
    jutsuPct,
    ultimatePct,
    goldPct,
    chakraOnWin,
  };
}
