export const ALCHEMY_STORAGE_KEY = 'shinobi-alchemy-v1';

export type ElixirId = 'fortune' | 'thunder' | 'spring';

export type ElixirDef = {
  id: ElixirId;
  name: string;
  kanji: string;
  tone: 'gold' | 'azure' | 'jade';
  durationSec: number;
  goldCost: number;
  chakraCost: number;
  shortEffect: string;
  goldIdlePct: number;
  chakraIdlePct: number;
  powerPct: number;
  critPct: number;
};

export const ELIXIR_DEFS: ElixirDef[] = [
  {
    id: 'fortune',
    name: 'Élixir de Fortune',
    kanji: '金',
    tone: 'gold',
    durationSec: 300,
    goldCost: 800,
    chakraCost: 110,
    shortEffect: '+100 % ryō idle (5 min)',
    goldIdlePct: 100,
    chakraIdlePct: 0,
    powerPct: 0,
    critPct: 0,
  },
  {
    id: 'thunder',
    name: 'Élixir de Foudre',
    kanji: '雷',
    tone: 'azure',
    durationSec: 300,
    goldCost: 1100,
    chakraCost: 140,
    shortEffect: '+15 % puiss. · +20 % crit (5 min)',
    goldIdlePct: 0,
    chakraIdlePct: 0,
    powerPct: 15,
    critPct: 20,
  },
  {
    id: 'spring',
    name: 'Élixir des Sources',
    kanji: '泉',
    tone: 'jade',
    durationSec: 300,
    goldCost: 950,
    chakraCost: 60,
    shortEffect: '+60 % chakra idle (5 min)',
    goldIdlePct: 0,
    chakraIdlePct: 60,
    powerPct: 0,
    critPct: 0,
  },
];

export type AlchemyState = Partial<Record<ElixirId, number>>; // expiresAt timestamp ms

export function loadAlchemyState(): AlchemyState {
  try {
    const raw = localStorage.getItem(ALCHEMY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: AlchemyState = {};
    for (const def of ELIXIR_DEFS) {
      const val = parsed[def.id];
      if (typeof val === 'number' && Number.isFinite(val)) {
        out[def.id] = val;
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveAlchemyState(state: AlchemyState): void {
  try {
    localStorage.setItem(ALCHEMY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function getActiveElixirBonuses(state: AlchemyState, now = Date.now()): {
  goldIdlePct: number;
  chakraIdlePct: number;
  powerPct: number;
  critPct: number;
  active: Array<{ def: ElixirDef; remainingSec: number }>;
} {
  let goldIdlePct = 0;
  let chakraIdlePct = 0;
  let powerPct = 0;
  let critPct = 0;
  const active: Array<{ def: ElixirDef; remainingSec: number }> = [];

  for (const def of ELIXIR_DEFS) {
    const exp = state[def.id] ?? 0;
    if (exp > now) {
      goldIdlePct += def.goldIdlePct;
      chakraIdlePct += def.chakraIdlePct;
      powerPct += def.powerPct;
      critPct += def.critPct;
      active.push({ def, remainingSec: Math.ceil((exp - now) / 1000) });
    }
  }
  return { goldIdlePct, chakraIdlePct, powerPct, critPct, active };
}

export function formatElixirTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
