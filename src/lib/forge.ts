import { getItem, items, type RpgState } from './rpg';

export const FORGE_STORAGE_KEY = 'shinobi-forge-v1';
export const FORGE_MAX_RANK = 5;

export type ForgeSetId = 'academy' | 'wind' | 'lightning' | 'shadow_bell' | 'flash' | 'warlord';

export type ForgeSetDef = {
  id: ForgeSetId;
  name: string;
  kanji: string;
  weaponId: string;
  artifactId: string;
  teamPowerPct: number;
  critBonusPct: number;
  goldBonusPct: number;
  summary: string;
};

export const FORGE_SETS: ForgeSetDef[] = [
  {
    id: 'academy',
    name: 'Set de l’Académie',
    kanji: '葉',
    weaponId: 'kunai',
    artifactId: 'charm',
    teamPowerPct: 4,
    critBonusPct: 4,
    goldBonusPct: 8,
    summary: '+4 % puissance d’équipe · +4 % crit · +8 % ryō',
  },
  {
    id: 'wind',
    name: 'Set des Vents Sacrés',
    kanji: '風',
    weaponId: 'katana',
    artifactId: 'scroll',
    teamPowerPct: 8,
    critBonusPct: 10,
    goldBonusPct: 0,
    summary: '+8 % puissance d’équipe · +10 % dégâts critiques',
  },
  {
    id: 'lightning',
    name: 'Set de l’Éclair Éternel',
    kanji: '雷',
    weaponId: 'blade',
    artifactId: 'mirror',
    teamPowerPct: 14,
    critBonusPct: 18,
    goldBonusPct: 10,
    summary: '+14 % puissance · +18 % critiques · +10 % ryō',
  },
  {
    id: 'shadow_bell',
    name: 'Set de l’Épreuve Secrète',
    kanji: '鈴',
    weaponId: 'shuriken_shadow',
    artifactId: 'bell_tactician',
    teamPowerPct: 10,
    critBonusPct: 12,
    goldBonusPct: 12,
    summary: '+10 % puissance · +12 % crit · +12 % ryō',
  },
  {
    id: 'flash',
    name: 'Set de l’Éclair Doré',
    kanji: '閃',
    weaponId: 'kunai_hiraishin',
    artifactId: 'seal_byakugo',
    teamPowerPct: 20,
    critBonusPct: 24,
    goldBonusPct: 14,
    summary: '+20 % puissance · +24 % critiques · +14 % ryō',
  },
  {
    id: 'warlord',
    name: 'Set des Légendes Pourpres',
    kanji: '極',
    weaponId: 'fan_warlord',
    artifactId: 'robe_sage',
    teamPowerPct: 28,
    critBonusPct: 30,
    goldBonusPct: 18,
    summary: '+28 % puissance · +30 % critiques · +18 % ryō',
  },
];

export type ForgeState = {
  ranks: Record<string, number>;
  totalFused: number;
  totalForged: number;
};

export function defaultForgeState(): ForgeState {
  return { ranks: {}, totalFused: 0, totalForged: 0 };
}

export function loadForgeState(): ForgeState {
  try {
    const raw = localStorage.getItem(FORGE_STORAGE_KEY);
    if (!raw) return defaultForgeState();
    const parsed = JSON.parse(raw) as Partial<ForgeState>;
    const ranks: Record<string, number> = {};
    if (parsed.ranks && typeof parsed.ranks === 'object') {
      for (const [k, v] of Object.entries(parsed.ranks)) {
        if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
          ranks[k] = Math.min(FORGE_MAX_RANK, Math.floor(v));
        }
      }
    }
    return {
      ranks,
      totalFused: typeof parsed.totalFused === 'number' ? Math.max(0, Math.floor(parsed.totalFused)) : 0,
      totalForged: typeof parsed.totalForged === 'number' ? Math.max(0, Math.floor(parsed.totalForged)) : 0,
    };
  } catch {
    return defaultForgeState();
  }
}

export function saveForgeState(state: ForgeState): void {
  try {
    localStorage.setItem(FORGE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors on restricted browsers
  }
}

export function getForgeRank(forge: ForgeState, itemId: string | null): number {
  if (!itemId) return 0;
  return Math.max(0, Math.min(FORGE_MAX_RANK, forge.ranks[itemId] ?? 0));
}

export function getEnhancedItemPower(itemId: string | null, forge: ForgeState): number {
  const item = getItem(itemId);
  if (!item) return 0;
  const rank = getForgeRank(forge, itemId);
  return Math.round(item.power * (1 + rank * 0.2));
}

export function getForgeExtraItemPower(rpg: RpgState, forge: ForgeState): number {
  const baseWeapon = getItem(rpg.weapon)?.power ?? 0;
  const baseArtifact = getItem(rpg.artifact)?.power ?? 0;
  return Math.max(
    0,
    getEnhancedItemPower(rpg.weapon, forge) - baseWeapon +
      getEnhancedItemPower(rpg.artifact, forge) - baseArtifact
  );
}

export function getActiveForgeSet(rpg: RpgState): ForgeSetDef | null {
  if (!rpg.weapon || !rpg.artifact) return null;
  return FORGE_SETS.find((s) => s.weaponId === rpg.weapon && s.artifactId === rpg.artifact) ?? null;
}

export function getForgeBonuses(
  rpg: RpgState,
  forge: ForgeState,
  baseTeamPower: number
): {
  activeSet: ForgeSetDef | null;
  extraFlatPower: number;
  setPowerBonus: number;
  totalBonusPower: number;
  critBonusPct: number;
  goldBonusPct: number;
} {
  const activeSet = getActiveForgeSet(rpg);
  const extraFlatPower = getForgeExtraItemPower(rpg, forge);
  const setPowerBonus = activeSet ? Math.round((baseTeamPower + extraFlatPower) * (activeSet.teamPowerPct / 100)) : 0;
  return {
    activeSet,
    extraFlatPower,
    setPowerBonus,
    totalBonusPower: extraFlatPower + setPowerBonus,
    critBonusPct: activeSet?.critBonusPct ?? 0,
    goldBonusPct: activeSet?.goldBonusPct ?? 0,
  };
}

export function getDuplicateCounts(inventory: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const id of inventory) {
    counts[id] = (counts[id] ?? 0) + 1;
  }
  return counts;
}

export function getFuseCost(itemId: string, currentRank: number, forgeLevel: number): { gold: number; chakra: number } {
  const item = getItem(itemId);
  const discount = Math.max(0.65, 1 - Math.max(0, forgeLevel - 1) * 0.08);
  const baseGold = item ? Math.round(item.price * 0.35) : 300;
  const rankMult = currentRank + 1;
  return {
    gold: Math.round(baseGold * rankMult * discount),
    chakra: Math.round((30 + rankMult * 25) * discount),
  };
}

export function getCraftCost(itemId: string, forgeLevel: number): { gold: number; chakra: number } {
  const item = getItem(itemId);
  const discount = Math.max(0.65, 1 - Math.max(0, forgeLevel - 1) * 0.08);
  const baseGold = item ? Math.round(item.price * 0.78) : 500;
  const chakraBase =
    item?.rarity === 'Légendaire'
      ? 240
      : item?.rarity === 'Épique'
        ? 140
        : item?.rarity === 'Rare'
          ? 75
          : 30;
  return {
    gold: Math.round(baseGold * discount),
    chakra: Math.round(chakraBase * discount),
  };
}

export function getCraftableItems() {
  return items;
}
