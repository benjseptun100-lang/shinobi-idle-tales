import { ELEMENT_WEAKNESS, SKILLS, isoWeekKey, type ElementName, type Ninja } from './game';

export const WEEKLY_RAID_STORAGE_KEY = 'shinobi-weekly-raid-v1';
export const MAX_DAILY_RAID_ATTEMPTS = 3;

export type RaidChestDef = {
  id: string;
  threshold: number;
  label: string;
  kanji: string;
  gold: number;
  gems: number;
  chakra: number;
  medals: number;
  scrolls: number;
  rareScrolls: number;
};

export const WEEKLY_RAID_CHESTS: RaidChestDef[] = [
  { id: 'c1', threshold: 15_000, label: 'Coffre d’Éclaireur', kanji: '銅', gold: 2500, gems: 60, chakra: 120, medals: 1, scrolls: 0, rareScrolls: 0 },
  { id: 'c2', threshold: 45_000, label: 'Coffre de Chūnin', kanji: '銀', gold: 4500, gems: 100, chakra: 200, medals: 2, scrolls: 1, rareScrolls: 0 },
  { id: 'c3', threshold: 100_000, label: 'Coffre de Jōnin', kanji: '金', gold: 7500, gems: 160, chakra: 300, medals: 3, scrolls: 1, rareScrolls: 0 },
  { id: 'c4', threshold: 220_000, label: 'Coffre d’Anbu', kanji: '玄', gold: 12000, gems: 240, chakra: 420, medals: 4, scrolls: 1, rareScrolls: 1 },
  { id: 'c5', threshold: 420_000, label: 'Coffre du Kage', kanji: '皇', gold: 20000, gems: 380, chakra: 600, medals: 6, scrolls: 2, rareScrolls: 1 },
];

export type WeeklyRaidBossDef = {
  id: string;
  name: string;
  title: string;
  element: ElementName;
  weakness: ElementName;
  kanji: string;
  quote: string;
};

export const WEEKLY_RAID_BOSSES: WeeklyRaidBossDef[] = [
  {
    id: 'kitsune',
    name: 'Kitsune des Cendres',
    title: 'Gardien incandescent',
    element: 'Feu',
    weakness: ELEMENT_WEAKNESS.Feu,
    kanji: '狐',
    quote: 'Seule la lame du vent fend ma fournaise.',
  },
  {
    id: 'raijin',
    name: 'Dragon d’Éclair',
    title: 'Seigneur de l’orage céleste',
    element: 'Foudre',
    weakness: ELEMENT_WEAKNESS.Foudre,
    kanji: '龍',
    quote: 'La terre inébranlable éteint mes arcs.',
  },
  {
    id: 'colosse',
    name: 'Colosse d’Obsidienne',
    title: 'Bastion de la faille ancienne',
    element: 'Terre',
    weakness: ELEMENT_WEAKNESS.Terre,
    kanji: '巨',
    quote: 'Aucun sort faible ne brise cette carapace.',
  },
  {
    id: 'garuda',
    name: 'Oiseau des Brumes',
    title: 'Souffle tranchant du nord',
    element: 'Vent',
    weakness: ELEMENT_WEAKNESS.Vent,
    kanji: '鳳',
    quote: 'L’éclair seul devance mes ailes.',
  },
];

export type WeeklyRaidProgress = {
  weekKey: string;
  dayKey: string;
  totalDamage: number;
  bestHit: number;
  attemptsUsed: number;
  claimedChestIds: string[];
};

export function getWeeklyRaidBoss(now = Date.now()): WeeklyRaidBossDef {
  const week = isoWeekKey(now);
  const num = Number(week.replace(/\D/g, '')) || 1;
  return WEEKLY_RAID_BOSSES[num % WEEKLY_RAID_BOSSES.length] ?? WEEKLY_RAID_BOSSES[0];
}

export function loadWeeklyRaid(now = Date.now()): WeeklyRaidProgress {
  const weekKey = isoWeekKey(now);
  const dayKey = new Date(now).toISOString().slice(0, 10);
  const fresh: WeeklyRaidProgress = {
    weekKey,
    dayKey,
    totalDamage: 0,
    bestHit: 0,
    attemptsUsed: 0,
    claimedChestIds: [],
  };
  try {
    const raw = localStorage.getItem(WEEKLY_RAID_STORAGE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<WeeklyRaidProgress>;
    if (parsed.weekKey !== weekKey) return fresh;
    return {
      weekKey,
      dayKey,
      totalDamage: typeof parsed.totalDamage === 'number' && Number.isFinite(parsed.totalDamage) ? Math.max(0, Math.floor(parsed.totalDamage)) : 0,
      bestHit: typeof parsed.bestHit === 'number' && Number.isFinite(parsed.bestHit) ? Math.max(0, Math.floor(parsed.bestHit)) : 0,
      attemptsUsed: parsed.dayKey === dayKey && typeof parsed.attemptsUsed === 'number' ? Math.max(0, Math.min(MAX_DAILY_RAID_ATTEMPTS, Math.floor(parsed.attemptsUsed))) : 0,
      claimedChestIds: Array.isArray(parsed.claimedChestIds) ? parsed.claimedChestIds.filter((id): id is string => typeof id === 'string') : [],
    };
  } catch {
    return fresh;
  }
}

export function saveWeeklyRaid(progress: WeeklyRaidProgress): void {
  try {
    localStorage.setItem(WEEKLY_RAID_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Optional local persistence
  }
}

export function computeRaidStrikeDamage(team: Ninja[], teamPower: number, boss: WeeklyRaidBossDef): {
  damage: number;
  weaknessCount: number;
  weaknessBonusPct: number;
  elementKanji: string;
} {
  const weaknessCount = team.slice(0, 4).filter((n) => n.element === boss.weakness).length;
  const weaknessBonusPct = Math.min(60, weaknessCount * 20);
  const variance = 0.94 + Math.random() * 0.14;
  const damage = Math.max(
    1200,
    Math.round(teamPower * 1.65 * (1 + weaknessBonusPct / 100) * variance)
  );
  return {
    damage,
    weaknessCount,
    weaknessBonusPct,
    elementKanji: SKILLS[boss.weakness]?.kanji ?? '風',
  };
}

export function countReadyRaidChests(progress: WeeklyRaidProgress): number {
  return WEEKLY_RAID_CHESTS.filter(
    (c) => progress.totalDamage >= c.threshold && !progress.claimedChestIds.includes(c.id)
  ).length;
}
