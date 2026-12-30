import type { SummonPoolId } from './game';

export const SUMMON_HISTORY_KEY = 'shinobi-summon-history-v1';
export const MAX_SUMMON_HISTORY = 30;

export type SummonHistoryEntry = {
  id: string;
  portrait: number;
  name: string;
  rarity: string;
  pool: SummonPoolId;
  isNew: boolean;
  isPity: boolean;
  newGrade?: number;
  at: number;
};

export function loadSummonHistory(): SummonHistoryEntry[] {
  try {
    const raw = localStorage.getItem(SUMMON_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x): x is SummonHistoryEntry => Boolean(x && typeof x.id === 'string' && typeof x.portrait === 'number'))
      .slice(0, MAX_SUMMON_HISTORY);
  } catch {
    return [];
  }
}

export function saveSummonHistory(entries: SummonHistoryEntry[]): void {
  try {
    localStorage.setItem(SUMMON_HISTORY_KEY, JSON.stringify(entries.slice(0, MAX_SUMMON_HISTORY)));
  } catch {
    // Ignore storage issues
  }
}

export function appendSummonHistory(
  prev: SummonHistoryEntry[],
  added: Omit<SummonHistoryEntry, 'id' | 'at'>[],
  now = Date.now()
): SummonHistoryEntry[] {
  const newItems: SummonHistoryEntry[] = added.map((item, idx) => ({
    ...item,
    id: `${now}-${idx}-${item.portrait}`,
    at: now,
  }));
  const next = [...newItems.reverse(), ...prev].slice(0, MAX_SUMMON_HISTORY);
  saveSummonHistory(next);
  return next;
}

export function formatRelativeSummonTime(at: number, now = Date.now()): string {
  const sec = Math.max(0, Math.floor((now - at) / 1000));
  if (sec < 60) return 'À l’instant';
  const min = Math.floor(sec / 60);
  if (min < 60) return `Il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `Il y a ${h}h`;
  return new Date(at).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
}
