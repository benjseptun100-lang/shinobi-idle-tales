export const FIVE_SHADOWS_STORAGE_KEY = 'shinobi-five-shadows-v1';

export type ShadowBossId = 'enka' | 'raigen' | 'ganseki' | 'shippu' | 'kuroha';

export type ShadowBossDef = {
  id: ShadowBossId;
  name: string;
  title: string;
  kanji: string;
  element: 'Feu' | 'Foudre' | 'Terre' | 'Vent' | 'Taijutsu';
  weakness: 'Feu' | 'Foudre' | 'Terre' | 'Vent' | 'Taijutsu';
  modifier: string;
  tone: 'crimson' | 'azure' | 'amber' | 'jade' | 'gold';
  tiers: Array<{
    tier: 1 | 2 | 3;
    label: string;
    requiredPower: number;
    gold: number;
    gems: number;
    chakra: number;
    medals: number;
  }>;
};

export const FIVE_SHADOW_BOSSES: ShadowBossDef[] = [
  {
    id: 'enka',
    name: 'Enka',
    title: 'Ombre des Braises',
    kanji: '炎',
    element: 'Feu',
    weakness: 'Vent',
    modifier: 'Équipe Vent : +35 % puissance effective',
    tone: 'crimson',
    tiers: [
      { tier: 1, label: 'Éclaireur', requiredPower: 3800, gold: 1800, gems: 35, chakra: 90, medals: 1 },
      { tier: 2, label: 'Gardien', requiredPower: 7600, gold: 4200, gems: 65, chakra: 180, medals: 2 },
      { tier: 3, label: 'Souverain', requiredPower: 13500, gold: 9000, gems: 110, chakra: 320, medals: 3 },
    ],
  },
  {
    id: 'raigen',
    name: 'Raigen',
    title: 'Ombre du Tonnerre',
    kanji: '雷',
    element: 'Foudre',
    weakness: 'Terre',
    modifier: 'Équipe Terre : +35 % puissance effective',
    tone: 'azure',
    tiers: [
      { tier: 1, label: 'Éclaireur', requiredPower: 4000, gold: 1900, gems: 35, chakra: 100, medals: 1 },
      { tier: 2, label: 'Gardien', requiredPower: 8000, gold: 4400, gems: 65, chakra: 190, medals: 2 },
      { tier: 3, label: 'Souverain', requiredPower: 14000, gold: 9500, gems: 115, chakra: 340, medals: 3 },
    ],
  },
  {
    id: 'ganseki',
    name: 'Ganseki',
    title: 'Ombre du Roc',
    kanji: '岩',
    element: 'Terre',
    weakness: 'Foudre',
    modifier: 'Équipe Foudre : +35 % puissance effective',
    tone: 'amber',
    tiers: [
      { tier: 1, label: 'Éclaireur', requiredPower: 4200, gold: 2000, gems: 40, chakra: 100, medals: 1 },
      { tier: 2, label: 'Gardien', requiredPower: 8400, gold: 4600, gems: 70, chakra: 200, medals: 2 },
      { tier: 3, label: 'Souverain', requiredPower: 14500, gold: 10000, gems: 120, chakra: 350, medals: 3 },
    ],
  },
  {
    id: 'shippu',
    name: 'Shippū',
    title: 'Ombre du Cyclone',
    kanji: '風',
    element: 'Vent',
    weakness: 'Feu',
    modifier: 'Équipe Feu : +35 % puissance effective',
    tone: 'jade',
    tiers: [
      { tier: 1, label: 'Éclaireur', requiredPower: 3900, gold: 1850, gems: 35, chakra: 95, medals: 1 },
      { tier: 2, label: 'Gardien', requiredPower: 7800, gold: 4300, gems: 65, chakra: 185, medals: 2 },
      { tier: 3, label: 'Souverain', requiredPower: 13800, gold: 9200, gems: 110, chakra: 330, medals: 3 },
    ],
  },
  {
    id: 'kuroha',
    name: 'Kuroha',
    title: 'Ombre du Poing',
    kanji: '拳',
    element: 'Taijutsu',
    weakness: 'Taijutsu',
    modifier: 'Équipe Taijutsu : +35 % puissance effective',
    tone: 'gold',
    tiers: [
      { tier: 1, label: 'Éclaireur', requiredPower: 4100, gold: 1950, gems: 40, chakra: 110, medals: 1 },
      { tier: 2, label: 'Gardien', requiredPower: 8200, gold: 4500, gems: 70, chakra: 210, medals: 2 },
      { tier: 3, label: 'Souverain', requiredPower: 14200, gold: 9800, gems: 120, chakra: 360, medals: 3 },
    ],
  },
];

export type FiveShadowsProgress = {
  dayKey: string;
  claimedTiers: number[];
  totalCleared: number;
};

export function getTodayUtcKey(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

export function getDailyShadowBoss(dayKey = getTodayUtcKey()): {
  boss: ShadowBossDef;
  nextBoss: ShadowBossDef;
  index: number;
} {
  const daysSinceEpoch = Math.floor(Date.parse(`${dayKey}T00:00:00Z`) / 86400000);
  const index = Math.abs(Number.isFinite(daysSinceEpoch) ? daysSinceEpoch : 0) % FIVE_SHADOW_BOSSES.length;
  const nextIndex = (index + 1) % FIVE_SHADOW_BOSSES.length;
  return {
    boss: FIVE_SHADOW_BOSSES[index],
    nextBoss: FIVE_SHADOW_BOSSES[nextIndex],
    index,
  };
}

export function loadFiveShadowsProgress(today = getTodayUtcKey()): FiveShadowsProgress {
  try {
    const raw = localStorage.getItem(FIVE_SHADOWS_STORAGE_KEY);
    if (!raw) return { dayKey: today, claimedTiers: [], totalCleared: 0 };
    const parsed = JSON.parse(raw) as Partial<FiveShadowsProgress>;
    const totalCleared = typeof parsed.totalCleared === 'number' && Number.isFinite(parsed.totalCleared)
      ? Math.max(0, Math.floor(parsed.totalCleared))
      : 0;
    if (parsed.dayKey !== today) {
      return { dayKey: today, claimedTiers: [], totalCleared };
    }
    const claimedTiers = Array.isArray(parsed.claimedTiers)
      ? parsed.claimedTiers.filter((t): t is number => typeof t === 'number' && [1, 2, 3].includes(t))
      : [];
    return { dayKey: today, claimedTiers, totalCleared };
  } catch {
    return { dayKey: today, claimedTiers: [], totalCleared: 0 };
  }
}

export function saveFiveShadowsProgress(progress: FiveShadowsProgress): void {
  try {
    localStorage.setItem(FIVE_SHADOWS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function getShadowEffectivePower(
  basePower: number,
  teamElements: string[],
  boss: ShadowBossDef
): { effectivePower: number; hasWeaknessBonus: boolean } {
  const hasWeaknessBonus = teamElements.includes(boss.weakness);
  return {
    effectivePower: hasWeaknessBonus ? Math.round(basePower * 1.35) : basePower,
    hasWeaknessBonus,
  };
}
