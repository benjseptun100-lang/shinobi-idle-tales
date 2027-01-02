import { describe, expect, it } from 'vitest';
import { createGameState } from './game';
import { chooseAccountSave, exportSaveJson, importSaveJson, parseSave, type GameSave } from './game-save';

const save = (savedAt: number): GameSave => ({ version: 1, savedAt, state: createGameState() });

describe('account save selection', () => {
  it('keeps an existing cloud account over a newer guest game', () => {
    const cloud = save(100);
    cloud.state.wins = 500;
    expect(chooseAccountSave(null, save(1000), cloud)).toBe(cloud);
  });
  it('keeps timestamp selection for saves belonging to the same account', () => {
    const account = save(500);
    expect(chooseAccountSave(account, save(1000), save(100))).toBe(account);
  });
  it('uses guest progress only when no account save exists', () => {
    const guest = save(1000);
    expect(chooseAccountSave(null, guest, null)).toBe(guest);
    expect(chooseAccountSave(null, null, null)).toBeNull();
  });
});

describe('legacy legendary save compatibility', () => {
  it.each([12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23])('preserves owned portrait %s and progress through load and import', (portrait) => {
    const old = save(100);
    old.state.wins = 700;
    old.state.ninjas.push({ ...old.state.ninjas[0], id: portrait + 1, portrait, name: 'Ancien légendaire', level: 45, power: 9000 });
    expect(parseSave(old)).toEqual(old);
    expect(importSaveJson(exportSaveJson(old.state, old.savedAt))).toEqual(old);
  });
  it('still rejects unsupported portraits', () => {
    const invalid = save(100);
    invalid.state.ninjas[0].portrait = 24;
    expect(parseSave(invalid)).toBeNull();
  });
});