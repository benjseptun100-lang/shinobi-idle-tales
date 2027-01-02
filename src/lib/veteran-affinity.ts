export const VETERAN_AFFINITY_STORAGE_KEY = 'shinobi-veteran-affinity-v1';

export type VeteranAffinityState = Record<number, number>;

export type VeteranRankInfo = {
  battles: number;
  rankIndex: number;
  label: string;
  bonusPct: number;
  nextThreshold: number | null;
  progressPct: number;
};

const VETERAN_RANKS: Array<{ min: number; label: string; bonusPct: number }> = [
  { min: 0, label: 'Recrue', bonusPct: 0 },
  { min: 15, label: 'Éclaireur', bonusPct: 3 },
  { min: 45, label: 'Aguerri', bonusPct: 6 },
  { min: 100, label: 'Vétéran', bonusPct: 10 },
  { min: 200, label: 'Légende', bonusPct: 15 },
];

export function loadVeteranAffinity(): VeteranAffinityState {
  try {
    const raw = localStorage.getItem(VETERAN_AFFINITY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: VeteranAffinityState = {};
    for (const [k, v] of Object.entries(parsed)) {
      const id = Number(k);
      if (Number.isInteger(id) && id > 0 && typeof v === 'number' && Number.isFinite(v) && v > 0) {
        out[id] = Math.floor(v);
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveVeteranAffinity(state: VeteranAffinityState): void {
  try {
    localStorage.setItem(VETERAN_AFFINITY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordSquadBattles(
  prev: VeteranAffinityState,
  ninjaIds: number[],
  amount = 1
): VeteranAffinityState {
  const next = { ...prev };
  for (const id of ninjaIds) {
    if (id > 0) next[id] = (next[id] ?? 0) + amount;
  }
  return next;
}

export function getVeteranRankInfo(
  state: VeteranAffinityState,
  ninjaId: number
): VeteranRankInfo {
  const battles = state[ninjaId] ?? 0;
  let rankIndex = 0;
  for (let i = 0; i < VETERAN_RANKS.length; i++) {
    if (battles >= VETERAN_RANKS[i].min) rankIndex = i;
  }
  const current = VETERAN_RANKS[rankIndex];
  const next = VETERAN_RANKS[rankIndex + 1] ?? null;
  if (!next) {
    return {
      battles,
      rankIndex,
      label: current.label,
      bonusPct: current.bonusPct,
      nextThreshold: null,
      progressPct: 100,
    };
  }
  const span = Math.max(1, next.min - current.min);
  const progressPct = Math.min(100, Math.round(((battles - current.min) / span) * 100));
  return {
    battles,
    rankIndex,
    label: current.label,
    bonusPct: current.bonusPct,
    nextThreshold: next.min,
    progressPct,
  };
}

export function computeTeamVeteranBonusPct(
  state: VeteranAffinityState,
  activeIds: number[]
): number {
  if (activeIds.length === 0) return 0;
  const sum = activeIds.reduce((acc, id) => acc + getVeteranRankInfo(state, id).bonusPct, 0);
  return Math.round(sum / activeIds.length);
}
