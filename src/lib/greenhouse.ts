import type { ElixirId } from './alchemy';

export const GREENHOUSE_STORAGE_KEY = 'shinobi-greenhouse-v1';

export type HerbId = 'golden_lotus' | 'storm_iris' | 'spring_moss';

export type HerbDef = {
  id: HerbId;
  name: string;
  kanji: string;
  tone: 'gold' | 'azure' | 'jade';
  elixirId: ElixirId;
  elixirLabel: string;
  growSec: number;
  chakraReward: number;
  xpReward: number;
};

export const HERB_DEFS: HerbDef[] = [
  {
    id: 'golden_lotus',
    name: 'Lotus Doré',
    kanji: '蓮',
    tone: 'gold',
    elixirId: 'fortune',
    elixirLabel: 'Élixir de Fortune',
    growSec: 90,
    chakraReward: 18,
    xpReward: 20,
  },
  {
    id: 'storm_iris',
    name: 'Iris d’Orage',
    kanji: '菖',
    tone: 'azure',
    elixirId: 'thunder',
    elixirLabel: 'Élixir de Foudre',
    growSec: 120,
    chakraReward: 24,
    xpReward: 25,
  },
  {
    id: 'spring_moss',
    name: 'Mousse des Sources',
    kanji: '苔',
    tone: 'jade',
    elixirId: 'spring',
    elixirLabel: 'Élixir des Sources',
    growSec: 105,
    chakraReward: 22,
    xpReward: 22,
  },
];

export type GreenhousePlot = {
  herbId: HerbId;
  readyAt: number; // timestamp ms when ready (0 = empty)
};

export type GreenhouseState = {
  herbs: Partial<Record<HerbId, number>>;
  plots: GreenhousePlot[];
  totalHarvested: number;
};

export function createInitialGreenhouseState(): GreenhouseState {
  const now = Date.now();
  return {
    herbs: { golden_lotus: 1 },
    plots: [
      { herbId: 'golden_lotus', readyAt: now },
      { herbId: 'storm_iris', readyAt: now + 30000 },
      { herbId: 'spring_moss', readyAt: now + 45000 },
    ],
    totalHarvested: 0,
  };
}

export function loadGreenhouseState(): GreenhouseState {
  try {
    const raw = localStorage.getItem(GREENHOUSE_STORAGE_KEY);
    if (!raw) return createInitialGreenhouseState();
    const parsed = JSON.parse(raw) as Partial<GreenhouseState>;
    const herbs: Partial<Record<HerbId, number>> = {};
    if (parsed.herbs && typeof parsed.herbs === 'object') {
      for (const def of HERB_DEFS) {
        const val = parsed.herbs[def.id];
        if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
          herbs[def.id] = Math.floor(val);
        }
      }
    }
    const plots: GreenhousePlot[] = HERB_DEFS.map((def, idx) => {
      const existing = Array.isArray(parsed.plots) ? parsed.plots[idx] : undefined;
      if (
        existing &&
        typeof existing.readyAt === 'number' &&
        Number.isFinite(existing.readyAt) &&
        HERB_DEFS.some((h) => h.id === existing.herbId)
      ) {
        return { herbId: existing.herbId, readyAt: existing.readyAt };
      }
      return { herbId: def.id, readyAt: Date.now() };
    });
    const totalHarvested =
      typeof parsed.totalHarvested === 'number' && Number.isFinite(parsed.totalHarvested)
        ? Math.max(0, Math.floor(parsed.totalHarvested))
        : 0;
    return { herbs, plots, totalHarvested };
  } catch {
    return createInitialGreenhouseState();
  }
}

export function saveGreenhouseState(state: GreenhouseState): void {
  try {
    localStorage.setItem(GREENHOUSE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function getHerbForElixir(elixirId: ElixirId): HerbDef | undefined {
  return HERB_DEFS.find((h) => h.elixirId === elixirId);
}

export function getHerbDef(herbId: HerbId): HerbDef | undefined {
  return HERB_DEFS.find((h) => h.id === herbId);
}

export function getEffectiveGrowMs(herbId: HerbId, sanctuaireLevel: number): number {
  const def = getHerbDef(herbId);
  const base = def ? def.growSec : 90;
  // Each Sanctuaire level reduces grow time by 6%, capped at -45%
  const speedReduction = Math.min(0.45, Math.max(0, sanctuaireLevel - 1) * 0.06);
  return Math.round(base * (1 - speedReduction) * 1000);
}

export function countReadyPlots(state: GreenhouseState, now = Date.now()): number {
  return state.plots.filter((p) => p.readyAt > 0 && p.readyAt <= now).length;
}

export function formatGrowTimer(sec: number): string {
  const clamped = Math.max(0, Math.ceil(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}s`;
}
