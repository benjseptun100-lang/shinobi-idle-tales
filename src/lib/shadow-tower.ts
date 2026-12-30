export type TowerFloorElement = 'Feu' | 'Foudre' | 'Terre' | 'Vent' | 'Taijutsu';

export type TowerFloor = {
  floor: number;
  title: string;
  guardian: string;
  element: TowerFloorElement;
  kanji: string;
  powerFactor: number;
  gold: number;
  chakra: number;
  xp: number;
  gems: number;
  scroll: number;
  rareScroll: number;
  milestone: boolean;
};

const ELEMENTS: Array<{ el: TowerFloorElement; kanji: string; names: string[] }> = [
  { el: 'Feu', kanji: '炎', names: ['Ombre Incandescente', 'Garde des Braises', 'Seigneur Cendré'] },
  { el: 'Foudre', kanji: '雷', names: ['Spectre Fulgurant', 'Sentinelle d’Éclair', 'Oracle du Tonnerre'] },
  { el: 'Terre', kanji: '岩', names: ['Golem de Basalte', 'Gardien de Granite', 'Colosse d’Obsidienne'] },
  { el: 'Vent', kanji: '風', names: ['Lame de Brume', 'Veilleur des Cimes', 'Tempête Silencieuse'] },
  { el: 'Taijutsu', kanji: '拳', names: ['Disciple de Fer', 'Poing Sans Ombre', 'Maître de la Porte'] },
];

export const SHADOW_TOWER_FLOORS = 10;

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashDay(dayKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dayKey.length; i++) {
    h ^= dayKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function buildDailyTower(dayKey: string): TowerFloor[] {
  const seed = hashDay(dayKey);
  return Array.from({ length: SHADOW_TOWER_FLOORS }, (_, idx) => {
    const floor = idx + 1;
    const elemMeta = ELEMENTS[(seed + floor * 3) % ELEMENTS.length]!;
    const guardian = elemMeta.names[(seed + floor) % elemMeta.names.length]!;
    const milestone = floor === 5 || floor === 10;
    return {
      floor,
      title: floor === 10 ? 'Sommet des Ombres' : floor === 5 ? 'Palier du Sceau' : `Étage ${floor}`,
      guardian,
      element: elemMeta.el,
      kanji: elemMeta.kanji,
      powerFactor: 0.48 + idx * 0.14,
      gold: 180 + floor * 115 + (milestone ? 350 : 0),
      chakra: 30 + floor * 18 + (milestone ? 80 : 0),
      xp: 45 + floor * 28 + (milestone ? 120 : 0),
      gems: milestone ? (floor === 10 ? 45 : 25) : 0,
      scroll: floor === 5 || floor === 10 ? 1 : 0,
      rareScroll: floor === 10 ? 1 : 0,
      milestone,
    };
  });
}

export function msUntilLocalMidnight(): number {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return Math.max(0, next.getTime() - now.getTime());
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

const TOWER_STORAGE_KEY = 'shinobi-shadow-tower-v1';

export type ShadowTowerProgress = {
  dayKey: string;
  clearedFloor: number;
};

export function loadShadowTowerProgress(): ShadowTowerProgress {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(TOWER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ShadowTowerProgress>;
      if (parsed.dayKey === today && typeof parsed.clearedFloor === 'number') {
        return {
          dayKey: today,
          clearedFloor: Math.max(0, Math.min(SHADOW_TOWER_FLOORS, Math.floor(parsed.clearedFloor))),
        };
      }
    }
  } catch {
    // Optional storage
  }
  return { dayKey: today, clearedFloor: 0 };
}

export function saveShadowTowerProgress(progress: ShadowTowerProgress): void {
  try {
    localStorage.setItem(TOWER_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Optional storage
  }
}
