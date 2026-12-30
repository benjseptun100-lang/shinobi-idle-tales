import type { GameState, Ninja } from './game';

export type ExpeditionMissionId = 'mist_trail' | 'broken_seal' | 'obsidian_archives' | 'astral_sanctuary';

export type ExpeditionMission = {
  id: ExpeditionMissionId;
  name: string;
  zone: string;
  description: string;
  durationSec: number;
  minNinjas: 1 | 2;
  maxNinjas: 1 | 2;
  favoredElements: string[];
  guaranteedScrolls: number;
  guaranteedRareScrolls: number;
  bonusRareScrollChance: number; // 0..1 base chance before affinity bonus
  goldReward: number;
  xpReward: number;
  gemsReward: number;
  medalsReward: number;
  potionsReward: number;
  minHeroLevel: number;
};

export type ActiveExpedition = {
  id: string;
  missionId: ExpeditionMissionId;
  ninjaIds: number[];
  startedAt: number;
  endsAt: number;
  bonusChancePct: number;
};

export const MAX_ACTIVE_EXPEDITIONS = 3;

export const EXPEDITION_MISSIONS: ExpeditionMission[] = [
  {
    id: 'mist_trail',
    name: 'Sentier des Brumes',
    zone: 'Frontière de la Feuille',
    description: 'Patrouille rapide dans les sous-bois argentés pour récupérer des rouleaux oubliés.',
    durationSec: 120,
    minNinjas: 1,
    maxNinjas: 1,
    favoredElements: ['Vent'],
    guaranteedScrolls: 1,
    guaranteedRareScrolls: 0,
    bonusRareScrollChance: 0.45,
    goldReward: 650,
    xpReward: 120,
    gemsReward: 15,
    medalsReward: 0,
    potionsReward: 0,
    minHeroLevel: 1,
  },
  {
    id: 'broken_seal',
    name: 'Ruines du Sceau Brisé',
    zone: 'Gorge des Lanternes',
    description: 'Fouille des stèles anciennes gardées par des mécanismes telluriques.',
    durationSec: 300,
    minNinjas: 1,
    maxNinjas: 2,
    favoredElements: ['Terre'],
    guaranteedScrolls: 1,
    guaranteedRareScrolls: 1,
    bonusRareScrollChance: 0.35,
    goldReward: 1400,
    xpReward: 240,
    gemsReward: 30,
    medalsReward: 1,
    potionsReward: 0,
    minHeroLevel: 1,
  },
  {
    id: 'obsidian_archives',
    name: "Archives d'Obsidienne",
    zone: 'Tour Engloutie',
    description: 'Infiltration discrète pour déchiffrer des parchemins scellés de foudre et de feu.',
    durationSec: 600,
    minNinjas: 2,
    maxNinjas: 2,
    favoredElements: ['Foudre', 'Feu'],
    guaranteedScrolls: 1,
    guaranteedRareScrolls: 2,
    bonusRareScrollChance: 0.4,
    goldReward: 2800,
    xpReward: 420,
    gemsReward: 55,
    medalsReward: 2,
    potionsReward: 0,
    minHeroLevel: 2,
  },
  {
    id: 'astral_sanctuary',
    name: 'Sanctuaire des Astres',
    zone: 'Crête du Crépuscule',
    description: 'Longue expédition périlleuse vers le sanctuaire céleste, source de savoir interdit.',
    durationSec: 1200,
    minNinjas: 2,
    maxNinjas: 2,
    favoredElements: ['Taijutsu', 'Feu'],
    guaranteedScrolls: 2,
    guaranteedRareScrolls: 3,
    bonusRareScrollChance: 0.5,
    goldReward: 5400,
    xpReward: 780,
    gemsReward: 100,
    medalsReward: 3,
    potionsReward: 1,
    minHeroLevel: 3,
  },
];

export function getExpeditionMission(id: ExpeditionMissionId): ExpeditionMission | undefined {
  return EXPEDITION_MISSIONS.find((m) => m.id === id);
}

/** Returns the set of ninja IDs currently dispatched on any active expedition. */
export function getDispatchedNinjaIds(state: GameState): Set<number> {
  const ids = new Set<number>();
  for (const exp of state.expeditions ?? []) {
    for (const id of exp.ninjaIds) ids.add(id);
  }
  return ids;
}

/** Returns all ninjas NOT in the active 4-slot combat squad. */
export function getInactiveNinjas(state: GameState): Ninja[] {
  return state.ninjas.slice(4);
}

/** Returns inactive ninjas that are free to be sent on an expedition. */
export function getAvailableExpeditionNinjas(state: GameState): Ninja[] {
  const dispatched = getDispatchedNinjaIds(state);
  return state.ninjas.slice(4).filter((n) => !dispatched.has(n.id));
}

export function computeExpeditionBonusPct(mission: ExpeditionMission, squad: Ninja[]): number {
  let pct = Math.round(mission.bonusRareScrollChance * 100);
  for (const ninja of squad) {
    if (mission.favoredElements.includes(ninja.element)) {
      pct += 20;
    }
    if (ninja.rarity === 'SSR') pct += 5;
    if (ninja.rarity === 'UR') pct += 10;
  }
  return Math.min(100, pct);
}

export function formatExpeditionDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    const mm = m % 60;
    return `${h}h ${String(mm).padStart(2, '0')}m`;
  }
  return `${m}:${String(rem).padStart(2, '0')}`;
}
