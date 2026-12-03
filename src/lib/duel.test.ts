import { describe, expect, it } from 'vitest';
import { duelTurn, newDuel } from './duel';
describe('Separate turn-based duels', () => {
  it('advances one turn only for a chosen action', () => { const start = newDuel(); expect(start.turn).toBe(1); expect(duelTurn(start, 'attack').turn).toBe(2); expect(start.hp).toBe(100); });
  it('guard restores energy and reduces retaliation', () => { const guarded = duelTurn(newDuel(), 'guard'); expect(guarded.energy).toBe(5); expect(guarded.hp).toBe(96); });
  it('refuses chakra without energy', () => { const state = { ...newDuel(), energy: 1 }; expect(duelTurn(state, 'chakra')).toBe(state); });
  it('ends a duel without further retaliation or actions', () => { const win = duelTurn({ ...newDuel(), enemyHp: 18 }, 'attack'); expect(win.result).toBe('won'); expect(win.hp).toBe(100); expect(duelTurn(win, 'attack')).toBe(win); });
});