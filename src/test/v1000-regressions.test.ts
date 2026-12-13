import { describe, expect, it } from 'vitest';
import { createGameState } from '@/lib/game';
import { createActionRuntime, executeGameAction } from '@/lib/game-actions';
import { parseSave } from '@/lib/game-save';
import { restoreIdle } from '@/lib/rpg';

const now = Date.parse('2026-12-13T09:00:00Z');

describe('V1000 regression checks', () => {
  it('keeps sealed spirits, captured rogues and the three new buildings through a save round-trip', () => {
    const base = createGameState();
    const state = { ...base, hunts: { spirits: ['enka'], rogues: ['reiko'] }, rpg: { ...base.rpg, buildings: { ...base.rpg.buildings, grenier: 2, bibliotheque: 3, sanctuaire: 4 } } };
    const saved = parseSave({ version: 1, savedAt: 1, state });
    expect(saved?.state.hunts).toEqual({ spirits: ['enka'], rogues: ['reiko'] });
    expect(saved?.state.rpg.buildings.grenier).toBe(2);
    expect(saved?.state.rpg.buildings.bibliotheque).toBe(3);
    expect(saved?.state.rpg.buildings.sanctuaire).toBe(4);
  });

  it('keeps an awakened ninja grade and omits it for ninjas without one', () => {
    const base = createGameState();
    const [first, ...rest] = base.ninjas;
    if (!first) throw new Error('missing starter ninja');
    const saved = parseSave({ version: 1, savedAt: 1, state: { ...base, ninjas: [{ ...first, grade: 2 }, ...rest] } });
    expect(saved?.state.ninjas[0]?.grade).toBe(2);
    expect(saved?.state.ninjas[1] && 'grade' in saved.state.ninjas[1]).toBe(false);
  });

  it('never stalls auto combat when a runtime carries an out-of-range speed', () => {
    const runtime = { ...createActionRuntime(now), auto: true, speed: 7 as unknown as 1 };
    const result = executeGameAction(createGameState(), runtime, { type: 'sync' }, now + 800);
    expect(Number.isFinite(result.runtime.battleAt)).toBe(true);
  });

  it('still grants the first-day login bonus of 60 gems', () => {
    const s = createGameState();
    const restored = restoreIdle({ ...s, rpg: { ...s.rpg, dailyKey: '2000-01-01' } }, now, now);
    expect(restored.gems).toBe(s.gems + 60);
  });
});
