import { describe, it, expect } from 'vitest';
import { upgradeNinja, battleDamage, stageReward, type Ninja } from './game';
const ninja: Ninja = { id: 1, name: 'Naruto', role: 'Attaquant', element: 'Vent', rarity: 'SSR', level: 12, power: 1240, portrait: 0 };
describe('idle gameplay', () => {
  it('deducts upgrade cost and increases power', () => {
    const result = upgradeNinja(ninja, 1000);
    expect(result.gold).toBe(520);
    expect(result.ninja.level).toBe(13);
    expect(result.ninja.power).toBe(1340);
  });
  it('rejects upgrades without enough gold', () => {
    expect(upgradeNinja(ninja, 20).success).toBe(false);
    expect(upgradeNinja(ninja, 20).gold).toBe(20);
  });
  it('ultimate deals four times normal damage', () => {
    expect(battleDamage(4840, true)).toBe(battleDamage(4840) * 4);
  });
  it('rewards completed stages', () => { expect(stageReward(1)).toBe(200); });
});