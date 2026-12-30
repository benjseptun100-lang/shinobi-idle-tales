import type { GameState } from './game';
import { getPrestigeStats } from './prestige';
import { loadStoryProgress } from './story-chronicles';

export type PersonalRecords = {
  bestPower: number;
  bestStage: number;
  bestCombo: number;
  bestTowerFloor: number;
};

export type RivalEntry = {
  id: string;
  name: string;
  title: string;
  power: number;
  stage: number;
  kanji: string;
};

export const RIVAL_LADDER: RivalEntry[] = [
  { id: 'r1', name: 'Kenta', title: 'Apprenti de Konoha', power: 4500, stage: 5, kanji: '葉' },
  { id: 'r2', name: 'Aoi', title: 'Éclaireuse du Vent', power: 9500, stage: 12, kanji: '風' },
  { id: 'r3', name: 'Renji', title: 'Lame de Brume', power: 18000, stage: 22, kanji: '霧' },
  { id: 'r4', name: 'Sora', title: 'Maître du Tonnerre', power: 35000, stage: 35, kanji: '雷' },
  { id: 'r5', name: 'Takeda', title: 'Garde d’Écarlate', power: 75000, stage: 55, kanji: '炎' },
  { id: 'r6', name: 'Haruka', title: 'Ombre d’Argent', power: 140000, stage: 80, kanji: '月' },
  { id: 'r7', name: 'Daiki', title: 'Pilier Tellurique', power: 260000, stage: 110, kanji: '岩' },
  { id: 'r8', name: 'Akane', title: 'Légende Vivante', power: 500000, stage: 150, kanji: '神' },
];

const RECORDS_KEY = 'shinobi-records-v1';

export function loadPersonalRecords(): PersonalRecords {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) return { bestPower: 0, bestStage: 1, bestCombo: 0, bestTowerFloor: 0 };
    const p = JSON.parse(raw) as Partial<PersonalRecords>;
    return {
      bestPower: typeof p.bestPower === 'number' && Number.isFinite(p.bestPower) ? p.bestPower : 0,
      bestStage: typeof p.bestStage === 'number' && Number.isFinite(p.bestStage) ? Math.max(1, p.bestStage) : 1,
      bestCombo: typeof p.bestCombo === 'number' && Number.isFinite(p.bestCombo) ? p.bestCombo : 0,
      bestTowerFloor:
        typeof p.bestTowerFloor === 'number' && Number.isFinite(p.bestTowerFloor) ? p.bestTowerFloor : 0,
    };
  } catch {
    return { bestPower: 0, bestStage: 1, bestCombo: 0, bestTowerFloor: 0 };
  }
}

export function savePersonalRecords(rec: PersonalRecords): void {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(rec));
  } catch {
    // Optional storage
  }
}

export function loadShadowTowerBestFloor(): number {
  try {
    // Check stored tower day record if present
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('shinobi-shadow-tower')) {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw) as { clearedFloors?: number[]; highestFloor?: number };
        if (Array.isArray(parsed.clearedFloors) && parsed.clearedFloors.length) {
          return Math.max(...parsed.clearedFloors);
        }
        if (typeof parsed.highestFloor === 'number') return parsed.highestFloor;
      }
    }
  } catch {
    // Optional storage
  }
  return 0;
}

export function computeRecordSnapshot(
  state: GameState,
  currentPower: number,
  currentCombo: number
): PersonalRecords {
  const prev = loadPersonalRecords();
  const towerFloor = Math.max(prev.bestTowerFloor, loadShadowTowerBestFloor());
  const next: PersonalRecords = {
    bestPower: Math.max(prev.bestPower, currentPower),
    bestStage: Math.max(prev.bestStage, state.stage),
    bestCombo: Math.max(prev.bestCombo, currentCombo),
    bestTowerFloor: towerFloor,
  };
  if (
    next.bestPower !== prev.bestPower ||
    next.bestStage !== prev.bestStage ||
    next.bestCombo !== prev.bestCombo ||
    next.bestTowerFloor !== prev.bestTowerFloor
  ) {
    savePersonalRecords(next);
  }
  return next;
}

export function computePlayerScore(
  state: GameState,
  records: PersonalRecords
): { score: number; rankNumber: number; rankTitle: string; nextRival: RivalEntry | null } {
  const seals = getPrestigeStats(state).seals;
  const endings = loadStoryProgress().claimedEndings.length;
  const beaten = RIVAL_LADDER.filter((r) => records.bestPower >= r.power).length;
  const rankNumber = RIVAL_LADDER.length + 1 - beaten;
  const score =
    Math.round(records.bestPower / 100) +
    records.bestStage * 25 +
    state.wins * 4 +
    (state.campaign?.progress ?? 0) * 80 +
    records.bestCombo * 12 +
    records.bestTowerFloor * 90 +
    endings * 120 +
    seals * 300;
  const nextRival = RIVAL_LADDER.find((r) => records.bestPower < r.power) ?? null;
  const rankTitle =
    rankNumber === 1
      ? 'Légende Suprême'
      : rankNumber <= 3
        ? 'Maître Kage'
        : rankNumber <= 5
          ? 'Jōnin d’Élite'
          : rankNumber <= 7
            ? 'Chūnin Confirmé'
            : 'Genin Prometteur';
  return { score, rankNumber, rankTitle, nextRival };
}
