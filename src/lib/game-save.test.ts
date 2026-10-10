import { describe, expect, it } from 'vitest';
import { createGameState } from './game';
import { chooseSave, parseSave } from './game-save';
describe('persistent progress', () => {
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
});