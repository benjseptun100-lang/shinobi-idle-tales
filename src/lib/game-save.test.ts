import { describe, expect, it } from 'vitest';
import { createGameState } from './game';
import { chooseSave, parseSave } from './game-save';
import { summonFromPool } from './game';
describe('persistent progress', () => {
  it('restores new portraits and still accepts legacy saves', () => {
    const state = summonFromPool(createGameState(), 'shadow', .99);
    expect(parseSave({ version: 1, savedAt: 100, state })?.state.ninjas.at(-1)?.portrait).toBe(11);
    expect(parseSave({ version: 1, savedAt: 100, state: createGameState() })?.state.ninjas).toHaveLength(4);
  });
  it('restores ninjas and resources from a valid save', () => {
    const state = { ...createGameState(), gold: 22222, gems: 333, stage: 9 };
    const save = parseSave({ version: 1, savedAt: 100, state });
    expect(save?.state.gold).toBe(22222);
    expect(save?.state.gems).toBe(333);
    expect(save?.state.stage).toBe(9);
    expect(save?.state.ninjas).toHaveLength(4);
  });
  it('chooses the most recent save without overwriting newer progress', () => {
    const oldSave = { version: 1 as const, savedAt: 100, state: createGameState() };
    const recentSave = { ...oldSave, savedAt: 200, state: { ...oldSave.state, stage: 7 } };
    expect(chooseSave(oldSave, recentSave)?.state.stage).toBe(7);
  });
  it('keeps campaign progress, medals and grades across saves', () => {
    const base = createGameState();
    const state = { ...base, campaign: { progress: 3 }, items: { medal: 5, potion: 1 }, ninjas: [{ ...base.ninjas[0]!, grade: 1 }, ...base.ninjas.slice(1)] };
    const save = parseSave({ version: 1, savedAt: 100, state });
    expect(save?.state.campaign?.progress).toBe(3);
    expect(save?.state.items?.medal).toBe(5);
    expect(save?.state.ninjas[0]?.grade).toBe(1);
  });
});
it('preserves all four new legendary portraits through save and restore', () => {
 for (let index = 0; index < 4; index++) {
  const state = summonFromPool(createGameState(), 'legends', index / 4);
  expect(parseSave({ version: 1, savedAt: 100, state })?.state.ninjas.at(-1)?.portrait).toBe(12 + index);
 }
});
