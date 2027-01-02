export const BENCH_TRAINING_STORAGE_KEY = 'shinobi-bench-training-v1';
export const MAX_BENCH_SLOTS = 4;

export type BenchTrainingSlot = {
  ninjaId: number;
  startedAt: number;
};

export type BenchTrainingState = {
  slots: BenchTrainingSlot[];
};

export function createBenchTrainingState(): BenchTrainingState {
  return { slots: [] };
}

export function loadBenchTrainingState(): BenchTrainingState {
  try {
    const raw = localStorage.getItem(BENCH_TRAINING_STORAGE_KEY);
    if (!raw) return createBenchTrainingState();
    const parsed = JSON.parse(raw) as Partial<BenchTrainingState>;
    if (!Array.isArray(parsed.slots)) return createBenchTrainingState();
    const seen = new Set<number>();
    const slots: BenchTrainingSlot[] = [];
    for (const entry of parsed.slots) {
      if (
        entry &&
        typeof entry.ninjaId === 'number' &&
        Number.isFinite(entry.ninjaId) &&
        typeof entry.startedAt === 'number' &&
        Number.isFinite(entry.startedAt) &&
        !seen.has(entry.ninjaId)
      ) {
        seen.add(entry.ninjaId);
        slots.push({ ninjaId: Math.floor(entry.ninjaId), startedAt: entry.startedAt });
      }
      if (slots.length >= MAX_BENCH_SLOTS) break;
    }
    return { slots };
  } catch {
    return createBenchTrainingState();
  }
}

export function saveBenchTrainingState(state: BenchTrainingState): void {
  try {
    localStorage.setItem(BENCH_TRAINING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

/** Seconds needed for one passive level-up, accelerated by the Dojo building. */
export function getBenchSecondsPerLevel(dojoLevel: number): number {
  const safeLevel = Math.max(1, Math.min(5, dojoLevel));
  return Math.max(40, 85 - (safeLevel - 1) * 10);
}

export function getBenchSlotProgress(
  slot: BenchTrainingSlot,
  dojoLevel: number,
  now: number
): {
  elapsedSec: number;
  secondsPerLevel: number;
  levelsReady: number;
  pct: number;
  remainingSec: number;
} {
  const secondsPerLevel = getBenchSecondsPerLevel(dojoLevel);
  const elapsedSec = Math.max(0, (now - slot.startedAt) / 1000);
  const levelsReady = Math.min(20, Math.floor(elapsedSec / secondsPerLevel));
  const intoLevel = elapsedSec % secondsPerLevel;
  const pct = levelsReady >= 20 ? 100 : Math.min(100, Math.round((intoLevel / secondsPerLevel) * 100));
  const remainingSec = levelsReady >= 20 ? 0 : Math.max(1, Math.ceil(secondsPerLevel - intoLevel));
  return { elapsedSec, secondsPerLevel, levelsReady, pct, remainingSec };
}

export function countReadyBenchLevels(
  bench: BenchTrainingState,
  dojoLevel: number,
  now: number,
  validNinjaIds?: Set<number>
): number {
  let total = 0;
  for (const slot of bench.slots) {
    if (validNinjaIds && !validNinjaIds.has(slot.ninjaId)) continue;
    total += getBenchSlotProgress(slot, dojoLevel, now).levelsReady;
  }
  return total;
}
