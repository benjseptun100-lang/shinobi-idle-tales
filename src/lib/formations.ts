import type { Ninja } from './game';

export const FORMATIONS_STORAGE_KEY = 'shinobi-formations-v1';

export type FormationSlotId = 'farm' | 'boss' | 'tower';

export type FormationSlotMeta = {
  id: FormationSlotId;
  label: string;
  kanji: string;
  hint: string;
};

export const FORMATION_SLOTS: FormationSlotMeta[] = [
  { id: 'farm', label: 'Farm', kanji: '狩', hint: 'Progression idle rapide' },
  { id: 'boss', label: 'Boss', kanji: '討', hint: 'Dégâts & raid' },
  { id: 'tower', label: 'Tour', kanji: '塔', hint: 'Tour des Ombres' },
];

export type SavedFormation = {
  ids: number[];
  savedAt: number;
};

export type FormationStore = Partial<Record<FormationSlotId, SavedFormation>>;

export function loadFormations(): FormationStore {
  try {
    const raw = localStorage.getItem(FORMATIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: FormationStore = {};
    for (const slot of ['farm', 'boss', 'tower'] as const) {
      const entry = parsed[slot] as Partial<SavedFormation> | undefined;
      if (entry && Array.isArray(entry.ids)) {
        const ids = entry.ids.filter((x): x is number => typeof x === 'number' && Number.isFinite(x)).slice(0, 4);
        if (ids.length === 4) {
          clean[slot] = { ids, savedAt: typeof entry.savedAt === 'number' ? entry.savedAt : Date.now() };
        }
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveFormationSlot(slot: FormationSlotId, team: Ninja[]): FormationStore {
  const store = loadFormations();
  const ids = team.slice(0, 4).map((n) => n.id);
  if (ids.length < 4) return store;
  const next: FormationStore = {
    ...store,
    [slot]: { ids, savedAt: Date.now() },
  };
  try {
    localStorage.setItem(FORMATIONS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Optional local persistence
  }
  return next;
}
