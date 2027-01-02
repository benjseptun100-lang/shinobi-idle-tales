export const ARTIFACT_CODEX_STORAGE_KEY = 'shinobi-artifact-codex-v1';

export type ArtifactId =
  | 'crimson_bell'
  | 'jade_abacus'
  | 'storm_mirror'
  | 'lotus_incense'
  | 'iron_seal'
  | 'golden_fan'
  | 'shadow_compass'
  | 'celestial_drum';

export type ArtifactContext = {
  stage: number;
  wins: number;
  summons: number;
  upgrades: number;
  rosterCount: number;
  hasUR: boolean;
  shadowsCleared: number;
  maxCombo: number;
};

export type ArtifactDef = {
  id: ArtifactId;
  name: string;
  kanji: string;
  rarity: 'Rare' | 'Épique' | 'Mythique';
  effectLabel: string;
  requirementLabel: string;
  gemsReward: number;
  powerPct?: number;
  goldPct?: number;
  chakraPct?: number;
  critPct?: number;
  jutsuPct?: number;
  guardBreakPct?: number;
  progress: (ctx: ArtifactContext) => { current: number; target: number };
};

export const ARTIFACT_CODEX: ArtifactDef[] = [
  {
    id: 'crimson_bell',
    name: 'Clochette Écarlate',
    kanji: '鈴',
    rarity: 'Rare',
    effectLabel: '+4 % puissance d’équipe',
    requirementLabel: 'Remporter 15 combats',
    gemsReward: 30,
    powerPct: 4,
    progress: (c) => ({ current: Math.min(15, c.wins), target: 15 }),
  },
  {
    id: 'jade_abacus',
    name: 'Boulier de Jade',
    kanji: '算',
    rarity: 'Rare',
    effectLabel: '+6 % ryō idle',
    requirementLabel: 'Atteindre l’étape 6',
    gemsReward: 35,
    goldPct: 6,
    progress: (c) => ({ current: Math.min(6, c.stage), target: 6 }),
  },
  {
    id: 'lotus_incense',
    name: 'Encens du Lotus',
    kanji: '蓮',
    rarity: 'Rare',
    effectLabel: '+7 % chakra idle',
    requirementLabel: 'Effectuer 8 améliorations',
    gemsReward: 35,
    chakraPct: 7,
    progress: (c) => ({ current: Math.min(8, c.upgrades), target: 8 }),
  },
  {
    id: 'storm_mirror',
    name: 'Miroir de Foudre',
    kanji: '鏡',
    rarity: 'Épique',
    effectLabel: '+5 % dégâts critiques',
    requirementLabel: 'Atteindre un enchaînement ×8',
    gemsReward: 50,
    critPct: 5,
    progress: (c) => ({ current: Math.min(8, c.maxCombo), target: 8 }),
  },
  {
    id: 'iron_seal',
    name: 'Sceau de Rupture',
    kanji: '破',
    rarity: 'Épique',
    effectLabel: '+20 % brise-garde ennemie',
    requirementLabel: 'Vaincre 2 paliers des 5 Ombres',
    gemsReward: 55,
    guardBreakPct: 20,
    progress: (c) => ({ current: Math.min(2, c.shadowsCleared), target: 2 }),
  },
  {
    id: 'golden_fan',
    name: 'Éventail Doré',
    kanji: '扇',
    rarity: 'Épique',
    effectLabel: '+6 % dégâts des jutsus',
    requirementLabel: 'Recruter 6 shinobis distincts',
    gemsReward: 55,
    jutsuPct: 6,
    progress: (c) => ({ current: Math.min(6, c.rosterCount), target: 6 }),
  },
  {
    id: 'shadow_compass',
    name: 'Boussole des Ombres',
    kanji: '針',
    rarity: 'Mythique',
    effectLabel: '+6 % ryō & +6 % chakra idle',
    requirementLabel: 'Atteindre l’étape 15',
    gemsReward: 75,
    goldPct: 6,
    chakraPct: 6,
    progress: (c) => ({ current: Math.min(15, c.stage), target: 15 }),
  },
  {
    id: 'celestial_drum',
    name: 'Tambour Céleste',
    kanji: '鼓',
    rarity: 'Mythique',
    effectLabel: '+8 % puissance & +4 % crit',
    requirementLabel: 'Posséder un shinobi UR',
    gemsReward: 90,
    powerPct: 8,
    critPct: 4,
    progress: (c) => ({ current: c.hasUR ? 1 : 0, target: 1 }),
  },
];

export type ArtifactCodexState = {
  claimedIds: string[];
};

export function loadArtifactCodexState(): ArtifactCodexState {
  try {
    const raw = localStorage.getItem(ARTIFACT_CODEX_STORAGE_KEY);
    if (!raw) return { claimedIds: [] };
    const parsed = JSON.parse(raw) as Partial<ArtifactCodexState>;
    const validIds = new Set(ARTIFACT_CODEX.map((a) => a.id));
    const claimedIds = Array.isArray(parsed.claimedIds)
      ? parsed.claimedIds.filter((id): id is string => typeof id === 'string' && validIds.has(id as ArtifactId))
      : [];
    return { claimedIds };
  } catch {
    return { claimedIds: [] };
  }
}

export function saveArtifactCodexState(state: ArtifactCodexState): void {
  try {
    localStorage.setItem(ARTIFACT_CODEX_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function computeArtifactBonuses(claimedIds: string[]): {
  powerPct: number;
  goldPct: number;
  chakraPct: number;
  critPct: number;
  jutsuPct: number;
  guardBreakPct: number;
} {
  const claimed = new Set(claimedIds);
  let powerPct = 0;
  let goldPct = 0;
  let chakraPct = 0;
  let critPct = 0;
  let jutsuPct = 0;
  let guardBreakPct = 0;
  for (const a of ARTIFACT_CODEX) {
    if (!claimed.has(a.id)) continue;
    powerPct += a.powerPct ?? 0;
    goldPct += a.goldPct ?? 0;
    chakraPct += a.chakraPct ?? 0;
    critPct += a.critPct ?? 0;
    jutsuPct += a.jutsuPct ?? 0;
    guardBreakPct += a.guardBreakPct ?? 0;
  }
  return { powerPct, goldPct, chakraPct, critPct, jutsuPct, guardBreakPct };
}

export function countReadyArtifacts(
  codex: ArtifactCodexState,
  ctx: ArtifactContext
): number {
  const claimed = new Set(codex.claimedIds);
  let count = 0;
  for (const a of ARTIFACT_CODEX) {
    if (claimed.has(a.id)) continue;
    const p = a.progress(ctx);
    if (p.current >= p.target) count++;
  }
  return count;
}
