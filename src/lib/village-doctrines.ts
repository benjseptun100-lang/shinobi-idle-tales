export const DOCTRINES_STORAGE_KEY = 'shinobi-village-doctrines-v1';
export const DOCTRINE_MAX_RANK = 3;

export type DoctrineBranchId = 'blade' | 'harvest' | 'guard';

export type DoctrineId =
  | 'assault_training'
  | 'crit_drill'
  | 'merchant_routes'
  | 'chakra_wells'
  | 'iron_formation'
  | 'scroll_archive';

export type DoctrineDef = {
  id: DoctrineId;
  branch: DoctrineBranchId;
  name: string;
  kanji: string;
  tone: 'crimson' | 'gold' | 'azure';
  shortEffect: string;
  perRankPct: number;
  baseGold: number;
  baseChakra: number;
  requires?: DoctrineId;
};

export const DOCTRINE_BRANCHES: Array<{
  id: DoctrineBranchId;
  label: string;
  kanji: string;
  tone: 'crimson' | 'gold' | 'azure';
}> = [
  { id: 'blade', label: 'Voie de la Lame', kanji: '剣', tone: 'crimson' },
  { id: 'harvest', label: 'Voie de la Récolte', kanji: '実', tone: 'gold' },
  { id: 'guard', label: 'Voie de la Garde', kanji: '盾', tone: 'azure' },
];

export const VILLAGE_DOCTRINES: DoctrineDef[] = [
  {
    id: 'assault_training',
    branch: 'blade',
    name: 'Formation d’Assaut',
    kanji: '刃',
    tone: 'crimson',
    shortEffect: '+4 % puissance d’équipe / rang',
    perRankPct: 4,
    baseGold: 1600,
    baseChakra: 110,
  },
  {
    id: 'crit_drill',
    branch: 'blade',
    name: 'Frappe de Précision',
    kanji: '撃',
    tone: 'crimson',
    shortEffect: '+3 % dégâts critiques / rang',
    perRankPct: 3,
    baseGold: 2800,
    baseChakra: 170,
    requires: 'assault_training',
  },
  {
    id: 'merchant_routes',
    branch: 'harvest',
    name: 'Routes Marchandes',
    kanji: '商',
    tone: 'gold',
    shortEffect: '+6 % ryō idle / rang',
    perRankPct: 6,
    baseGold: 1400,
    baseChakra: 90,
  },
  {
    id: 'chakra_wells',
    branch: 'harvest',
    name: 'Puits de Chakra',
    kanji: '泉',
    tone: 'gold',
    shortEffect: '+8 % chakra idle / rang',
    perRankPct: 8,
    baseGold: 2400,
    baseChakra: 150,
    requires: 'merchant_routes',
  },
  {
    id: 'iron_formation',
    branch: 'guard',
    name: 'Muraille Vivante',
    kanji: '壁',
    tone: 'azure',
    shortEffect: '+5 % stabilité & gain ryō / rang',
    perRankPct: 5,
    baseGold: 1500,
    baseChakra: 100,
  },
  {
    id: 'scroll_archive',
    branch: 'guard',
    name: 'Archives Scellées',
    kanji: '巻',
    tone: 'azure',
    shortEffect: '+5 % dégâts jutsus / rang',
    perRankPct: 5,
    baseGold: 2600,
    baseChakra: 165,
    requires: 'iron_formation',
  },
];

export type VillageDoctrinesState = Record<DoctrineId, number>;

export function defaultDoctrinesState(): VillageDoctrinesState {
  return {
    assault_training: 0,
    crit_drill: 0,
    merchant_routes: 0,
    chakra_wells: 0,
    iron_formation: 0,
    scroll_archive: 0,
  };
}

export function loadVillageDoctrines(): VillageDoctrinesState {
  const base = defaultDoctrinesState();
  try {
    const raw = localStorage.getItem(DOCTRINES_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<VillageDoctrinesState>;
    for (const def of VILLAGE_DOCTRINES) {
      const val = parsed[def.id];
      if (typeof val === 'number' && Number.isFinite(val)) {
        base[def.id] = Math.max(0, Math.min(DOCTRINE_MAX_RANK, Math.floor(val)));
      }
    }
    return base;
  } catch {
    return base;
  }
}

export function saveVillageDoctrines(state: VillageDoctrinesState): void {
  try {
    localStorage.setItem(DOCTRINES_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Optional local storage
  }
}

export function getDoctrineDef(id: DoctrineId): DoctrineDef | undefined {
  return VILLAGE_DOCTRINES.find((d) => d.id === id);
}

export function getDoctrineUpgradeCost(
  id: DoctrineId,
  currentRank: number
): { gold: number; chakra: number } {
  const def = getDoctrineDef(id);
  const r = Math.max(0, currentRank);
  const baseGold = def?.baseGold ?? 1500;
  const baseChakra = def?.baseChakra ?? 100;
  return {
    gold: Math.round(baseGold * (1 + r * 0.75)),
    chakra: Math.round(baseChakra * (1 + r * 0.65)),
  };
}

export function computeDoctrineBonuses(doctrines: VillageDoctrinesState): {
  totalRanks: number;
  teamPowerPct: number;
  critBonusPct: number;
  goldIdlePct: number;
  chakraIdlePct: number;
  jutsuDmgPct: number;
} {
  const assault = doctrines.assault_training ?? 0;
  const crit = doctrines.crit_drill ?? 0;
  const merchant = doctrines.merchant_routes ?? 0;
  const wells = doctrines.chakra_wells ?? 0;
  const iron = doctrines.iron_formation ?? 0;
  const archive = doctrines.scroll_archive ?? 0;
  return {
    totalRanks: assault + crit + merchant + wells + iron + archive,
    teamPowerPct: assault * 4,
    critBonusPct: crit * 3,
    goldIdlePct: merchant * 6 + iron * 5,
    chakraIdlePct: wells * 8,
    jutsuDmgPct: archive * 5,
  };
}
