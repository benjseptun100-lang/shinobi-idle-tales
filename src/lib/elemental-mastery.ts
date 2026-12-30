import type { ElementName } from './game';

export const MASTERY_STORAGE_KEY = 'shinobi-elemental-mastery-v1';
export const MASTERY_MAX_RANK = 10;

export type ElementalMasteryTrack = {
  element: ElementName;
  name: string;
  kanji: string;
  color: string;
  powerPctPerRank: number;
  jutsuPctPerRank: number;
  desc: string;
};

export const ELEMENTAL_MASTERY_TRACKS: ElementalMasteryTrack[] = [
  {
    element: 'Feu',
    name: 'Voie de la Braise',
    kanji: '炎',
    color: 'crimson',
    powerPctPerRank: 2,
    jutsuPctPerRank: 5,
    desc: 'Amplifie l’ardeur du clan et les jutsus Feu',
  },
  {
    element: 'Foudre',
    name: 'Voie de l’Éclair',
    kanji: '雷',
    color: 'azure',
    powerPctPerRank: 2,
    jutsuPctPerRank: 5,
    desc: 'Renforce la précision critique et les jutsus Foudre',
  },
  {
    element: 'Terre',
    name: 'Voie Tellurique',
    kanji: '岩',
    color: 'amber',
    powerPctPerRank: 2,
    jutsuPctPerRank: 4,
    desc: 'Consolide la puissance brute et la défense d’équipe',
  },
  {
    element: 'Vent',
    name: 'Voie du Cyclone',
    kanji: '風',
    color: 'jade',
    powerPctPerRank: 2,
    jutsuPctPerRank: 5,
    desc: 'Accélère l’élan offensif et les lames de Vent',
  },
  {
    element: 'Taijutsu',
    name: 'Voie du Poing',
    kanji: '拳',
    color: 'gold',
    powerPctPerRank: 2,
    jutsuPctPerRank: 6,
    desc: 'Démultiplie la force physique et le Taijutsu',
  },
];

export type ElementalMasteryState = Record<ElementName, number>;

export function defaultMasteryState(): ElementalMasteryState {
  return { Feu: 0, Foudre: 0, Terre: 0, Vent: 0, Taijutsu: 0 };
}

export function loadElementalMastery(): ElementalMasteryState {
  const base = defaultMasteryState();
  try {
    const raw = localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<ElementalMasteryState>;
    for (const el of ['Feu', 'Foudre', 'Terre', 'Vent', 'Taijutsu'] as ElementName[]) {
      const val = parsed[el];
      if (typeof val === 'number' && Number.isFinite(val)) {
        base[el] = Math.max(0, Math.min(MASTERY_MAX_RANK, Math.floor(val)));
      }
    }
    return base;
  } catch {
    return base;
  }
}

export function saveElementalMastery(state: ElementalMasteryState): void {
  try {
    localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage issues
  }
}

export function getMasteryUpgradeCost(currentRank: number): { chakra: number; gold: number } {
  const r = Math.max(0, currentRank);
  return {
    chakra: 90 + r * 65,
    gold: 1200 + r * 950,
  };
}

export function computeMasteryBonuses(mastery: ElementalMasteryState): {
  totalRanks: number;
  teamPowerPct: number;
  elementJutsuPct: Record<ElementName, number>;
} {
  let totalRanks = 0;
  let teamPowerPct = 0;
  const elementJutsuPct: Record<ElementName, number> = {
    Feu: 0,
    Foudre: 0,
    Terre: 0,
    Vent: 0,
    Taijutsu: 0,
  };
  for (const track of ELEMENTAL_MASTERY_TRACKS) {
    const r = Math.max(0, Math.min(MASTERY_MAX_RANK, mastery[track.element] ?? 0));
    totalRanks += r;
    teamPowerPct += r * track.powerPctPerRank;
    elementJutsuPct[track.element] = r * track.jutsuPctPerRank;
  }
  return { totalRanks, teamPowerPct, elementJutsuPct };
}
