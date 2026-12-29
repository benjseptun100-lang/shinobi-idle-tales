import { describe, expect, it } from 'vitest';
import { createGameState } from './game';
import { createActionRuntime, executeGameAction } from './game-actions';
import { parseSave } from './game-save';
import { duelTurn, newDuel } from './duel';
import { getTalentPointsTotal } from './talents';

const now = Date.parse('2026-12-29T06:00:00Z');
const runtime = () => ({ ...createActionRuntime(now), auto: false });

describe('Archive expansion regressions', () => {
  it('earns one point every three levels, with grade and rarity bonuses', () => {
    expect(getTalentPointsTotal({ level: 2, grade: 0, rarity: 'SR' })).toBe(0);
    expect(getTalentPointsTotal({ level: 3, grade: 1, rarity: 'SSR' })).toBe(3);
    expect(getTalentPointsTotal({ level: 6, grade: 0, rarity: 'UR' })).toBe(4);
  });
  it('spends points, refuses locked tiers and refunds points for 100 ryō', () => {
    const base = createGameState();
    const ninja = base.ninjas[0]!;
    const state = { ...base, ninjas: [{ ...ninja, level: 3, rarity: 'SR' }, ...base.ninjas.slice(1)] };
    const locked = executeGameAction(state, runtime(), { type: 'unlock-talent', id: ninja.id, talentId: 'chakra_surge' }, now);
    expect(locked.state.ninjas[0]?.talents).toBeUndefined();
    const unlocked = executeGameAction(state, runtime(), { type: 'unlock-talent', id: ninja.id, talentId: 'chakra_flow' }, now);
    expect(unlocked.state.ninjas[0]?.talents?.chakra_flow).toBe(1);
    const exhausted = executeGameAction(unlocked.state, runtime(), { type: 'unlock-talent', id: ninja.id, talentId: 'chakra_flow' }, now);
    expect(exhausted.state.ninjas[0]?.talents?.chakra_flow).toBe(1);
    const reset = executeGameAction(unlocked.state, runtime(), { type: 'reset-talents', id: ninja.id }, now);
    expect(reset.state.gold).toBe(state.gold - 100);
    expect(reset.state.ninjas[0]?.talents).toBeUndefined();
  });
  it('forges only with three scrolls and 150 chakra, then consumes once', () => {
    const base = { ...createGameState(), chakra: 150, items: { scroll: 3 } };
    const poor = executeGameAction({ ...base, chakra: 149 }, runtime(), { type: 'craft-rare-scroll' }, now);
    expect(poor.state.items?.rareScroll).toBeUndefined();
    const crafted = executeGameAction(base, runtime(), { type: 'craft-rare-scroll' }, now);
    expect(crafted.state.items).toMatchObject({ scroll: 0, rareScroll: 1 });
    expect(crafted.state.chakra).toBe(0);
    const consumed = executeGameAction(crafted.state, runtime(), { type: 'use-item', item: 'rareScroll' }, now);
    expect(consumed.state.rpg.xp).toBe(base.rpg.xp + 750);
    expect(consumed.state.chakra).toBe(120);
    expect(consumed.state.items).toMatchObject({ rareScroll: 0, medal: 1 });
    const twice = executeGameAction(consumed.state, runtime(), { type: 'use-item', item: 'rareScroll' }, now);
    expect(twice.state.rpg.xp).toBe(consumed.state.rpg.xp);
  });
  it('preserves talents and rare scrolls while still accepting old saves', () => {
    const state = createGameState();
    expect(parseSave({ version: 1, savedAt: now, state })).not.toBeNull();
    const expanded = { ...state, items: { rareScroll: 2 }, ninjas: [{ ...state.ninjas[0]!, talents: { chakra_flow: 1 } }, ...state.ninjas.slice(1)] };
    const restored = parseSave({ version: 1, savedAt: now, state: expanded });
    expect(restored?.state.ninjas[0]?.talents?.chakra_flow).toBe(1);
    expect(restored?.state.items?.rareScroll).toBe(2);
  });
  it('breaks a guard for one chakra and stuns the rival', () => {
    const state = { ...newDuel('guardian'), turn: 2 };
    const next = duelTurn(state, 'break');
    expect(next.enemyHp).toBe(74);
    expect(next.energy).toBe(2);
    expect(next.hp).toBe(100);
    expect(next.rivalStunned).toBe(true);
    expect(duelTurn({ ...state, energy: 0 }, 'break')).toEqual({ ...state, energy: 0 });
  });
  it('focuses to recover and strengthen the next offensive move only', () => {
    const focused = duelTurn({ ...newDuel('assault'), hp: 50 }, 'focus');
    expect(focused.hp).toBe(54);
    expect(focused.energy).toBe(5);
    expect(focused.focused).toBe(true);
    const attack = duelTurn(focused, 'attack');
    expect(attack.enemyHp).toBe(75);
    expect(attack.focused).toBe(false);
  });
});