import { describe, it, expect } from 'vitest';
import { initialNinjas, upgradeNinja, battleDamage, stageReward } from './game';
describe('idle gameplay', () => {
  it('deducts upgrade cost and increases power', () => {
    const result = upgradeNinja(initialNinjas[0], 1000);
    expect(result.gold).toBe(520);
    expect(result.ninja.level).toBe(13);
    expect(result.ninja.power).toBe(1340);
  });
  it('rejects upgrades without enough gold', () => {
    expect(upgradeNinja(initialNinjas[0], 20).success).toBe(false);
    expect(upgradeNinja(initialNinjas[0], 20).gold).toBe(20);
  });
  it('ultimate deals four times normal damage', () => {
    expect(battleDamage(4840, true)).toBe(battleDamage(4840) * 4);
  });
  it('rewards completed stages', () => { expect(stageReward(1)).toBe(200); });
});