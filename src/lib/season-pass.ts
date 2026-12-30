import type { GameState } from './game';

export const SEASON_PASS_STORAGE_KEY = 'shinobi-season-pass-v1';

export type SeasonTierDef = {
  tier: number;
  trophies: number;
  label: string;
  kanji: string;
  gold: number;
  gems: number;
  chakra: number;
  medals: number;
  scrolls: number;
  rareScrolls: number;
  isGrand?: boolean;
};

export const SEASON_PASS_TIERS: SeasonTierDef[] = [
  { tier: 1, trophies: 20, label: 'Éveil de saison', kanji: '一', gold: 1000, gems: 40, chakra: 0, medals: 0, scrolls: 0, rareScrolls: 0 },
  { tier: 2, trophies: 55, label: 'Fiole du sentier', kanji: '二', gold: 0, gems: 55, chakra: 150, medals: 1, scrolls: 0, rareScrolls: 0 },
  { tier: 3, trophies: 100, label: 'Savoir ancien', kanji: '三', gold: 2000, gems: 70, chakra: 0, medals: 0, scrolls: 1, rareScrolls: 0 },
  { tier: 4, trophies: 160, label: 'Sceau d’argent', kanji: '四', gold: 0, gems: 95, chakra: 220, medals: 2, scrolls: 0, rareScrolls: 0 },
  { tier: 5, trophies: 235, label: 'Relique intermédiaire', kanji: '五', gold: 3800, gems: 130, chakra: 0, medals: 2, scrolls: 1, rareScrolls: 0 },
  { tier: 6, trophies: 330, label: 'Lame de saison', kanji: '六', gold: 0, gems: 155, chakra: 300, medals: 3, scrolls: 0, rareScrolls: 0 },
  { tier: 7, trophies: 450, label: 'Parchemin scellé', kanji: '七', gold: 6000, gems: 185, chakra: 0, medals: 3, scrolls: 1, rareScrolls: 1 },
  { tier: 8, trophies: 600, label: 'Éclat de lune', kanji: '八', gold: 8000, gems: 220, chakra: 400, medals: 4, scrolls: 0, rareScrolls: 0 },
  { tier: 9, trophies: 780, label: 'Avant-garde Kage', kanji: '九', gold: 11000, gems: 260, chakra: 500, medals: 5, scrolls: 2, rareScrolls: 0 },
  { tier: 10, trophies: 1000, label: 'Coffre du Shōgun', kanji: '覇', gold: 18000, gems: 420, chakra: 700, medals: 8, scrolls: 2, rareScrolls: 1, isGrand: true },
];

export type SeasonPassState = {
  seasonKey: string;
  claimedTiers: number[];
};

export function currentSeasonKey(now = Date.now()): string {
  const d = new Date(now);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function loadSeasonPass(now = Date.now()): SeasonPassState {
  const key = currentSeasonKey(now);
  try {
    const raw = localStorage.getItem(SEASON_PASS_STORAGE_KEY);
    if (!raw) return { seasonKey: key, claimedTiers: [] };
    const parsed = JSON.parse(raw) as Partial<SeasonPassState>;
    if (parsed.seasonKey !== key) return { seasonKey: key, claimedTiers: [] };
    return {
      seasonKey: key,
      claimedTiers: Array.isArray(parsed.claimedTiers)
        ? parsed.claimedTiers.filter((t): t is number => typeof t === 'number' && Number.isInteger(t))
        : [],
    };
  } catch {
    return { seasonKey: key, claimedTiers: [] };
  }
}

export function saveSeasonPass(state: SeasonPassState): void {
  try {
    localStorage.setItem(SEASON_PASS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage issues
  }
}

export function computeSeasonTrophies(state: GameState): number {
  return (
    state.wins * 2 +
    state.upgrades * 3 +
    state.summons * 8 +
    (state.campaign?.progress ?? 0) * 20 +
    (state.rpg.gamesWon ?? 0) * 6 +
    (state.guildBosses ?? 0) * 18
  );
}

export function countReadySeasonTiers(state: GameState, pass: SeasonPassState): number {
  const trophies = computeSeasonTrophies(state);
  return SEASON_PASS_TIERS.filter(
    (t) => trophies >= t.trophies && !pass.claimedTiers.includes(t.tier)
  ).length;
}
