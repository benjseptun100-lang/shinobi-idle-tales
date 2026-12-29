import { describe, expect, it } from 'vitest';
import { advanceTower, newTowerDuel, TOWER_FLOORS, duelTurn, newDuel } from './duel';

describe('Separate turn-based duels', () => {
  it('advances one turn and leaves the input state unchanged', () => {
    const start = newDuel();
    expect(duelTurn(start, 'attack').turn).toBe(2);
    expect(start.hp).toBe(100);
  });
  it('guard restores energy and reduces retaliation', () => {
    const guarded = duelTurn(newDuel(), 'guard');
    expect(guarded.energy).toBe(5);
    expect(guarded.hp).toBe(96);
  });
  it('refuses chakra without energy', () => {
    const state = { ...newDuel(), energy: 1 };
    expect(duelTurn(state, 'chakra')).toBe(state);
  });
  it('substitution costs one energy, damages the rival and avoids retaliation', () => {
    const state = newDuel();
    const next = duelTurn(state, 'substitute');

    expect([next.enemyHp, next.hp, next.energy, next.effect]).toEqual([86, 100, 2, 'substitute']);
    expect(next.log).toContain('Substitution !');
    expect(duelTurn({ ...state, energy: 0 }, 'substitute')).toMatchObject({ energy: 0, turn: 1 });
  });
  it('ends a duel without retaliation or further actions', () => {
    const win = duelTurn({ ...newDuel(), enemyHp: 18 }, 'attack');
    expect(win.result).toBe('won');
    expect(win.hp).toBe(100);
    expect(duelTurn(win, 'attack')).toBe(win);
  });
  it('allows the perfect counter only on the power-attack turn', () => {
    const ready = { ...newDuel(), turn: 3 };
    const counter = duelTurn(ready, 'counter');
    expect([counter.enemyHp, counter.hp, counter.energy, counter.effect]).toEqual([72, 100, 2, 'counter']);
    expect(duelTurn(newDuel(), 'counter')).toEqual(newDuel());
  });
  it('refuses a perfect counter without chakra', () => {
    const ready = { ...newDuel(), turn: 3, energy: 0 };
    expect(duelTurn(ready, 'counter')).toBe(ready);
  });
  it('lets chakra pierce the rival guard while physical attack is reduced', () => {
    const guarded = { ...newDuel(), turn: 2 };
    expect(duelTurn(guarded, 'attack').enemyHp).toBe(91);
    expect(duelTurn(guarded, 'chakra').enemyHp).toBe(68);
  });
  it('builds a three-step taijutsu combo and resets it after another move', () => {
    const first = duelTurn(newDuel(), 'attack');
    const second = duelTurn(first, 'attack');
    const third = duelTurn(second, 'attack');
    expect([first.combo, second.combo, third.combo]).toEqual([1, 2, 3]);
    expect(second.enemyHp).toBe(71);
    expect(third.enemyHp).toBe(45);
    expect(duelTurn(third, 'guard').combo).toBe(0);
  });
});

  it('gives each rival a distinct, predictable combat rhythm', async () => {
    const { isRivalStrongTurn, isRivalGuardingTurn } = await import('./duel');
    expect(isRivalStrongTurn(2, 'assault')).toBe(true);
    expect(isRivalStrongTurn(2, 'guardian')).toBe(false);
    expect(isRivalStrongTurn(3, 'tactician')).toBe(true);
    expect(isRivalGuardingTurn(2, 'assault')).toBe(false);
    expect(isRivalGuardingTurn(2, 'guardian')).toBe(true);
    expect(isRivalGuardingTurn(2, 'tactician')).toBe(true);
  });
  it('preserves the selected rival style through a duel and its restart', () => {
    const start = newDuel('assault');
    const next = duelTurn(start, 'attack');
    expect(next.rivalStyle).toBe('assault');
    expect(newDuel(next.rivalStyle).rivalStyle).toBe('assault');
  });

it('progresses through five tower floors only after victory and restores player resources', () => {
 let state = newTowerDuel();
 expect(advanceTower(state)).toBe(state);
 expect(advanceTower({ ...state, result: 'lost' }).towerFloor).toBe(1);
 for (let floor = 1; floor < TOWER_FLOORS; floor++) {
  state = advanceTower({ ...state, result: 'won', hp: 1, energy: 0 });
  expect([state.towerFloor, state.hp, state.energy, state.enemyHp]).toEqual([floor + 1, 100, 3, 100 + floor * 10]);
 }
 const final = { ...state, result: 'won' as const };
 expect(advanceTower(final)).toBe(final);
 expect(duelTurn(newTowerDuel(), 'attack').towerFloor).toBe(1);
});
it('bounds tower floor inputs', () => {
 expect(newTowerDuel(-3).towerFloor).toBe(1);
 expect(newTowerDuel(Infinity).towerFloor).toBe(1);
 expect(newTowerDuel(999).towerFloor).toBe(5);
});
