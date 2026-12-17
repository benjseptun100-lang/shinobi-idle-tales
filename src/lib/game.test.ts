import { describe, it, expect } from 'vitest';
import { ACHIEVEMENTS, CAMPAIGN, upgradeNinja, battleDamage, stageReward, claimLoot, createGameState, recruitNinja, resolveAttack, manualAttack, summonFromPool, ninjaCatalog, evolutionPath, type Ninja } from './game';
import { idleTick, playerLevel, rankName, rewardGame, restoreIdle } from './rpg';
const ninja: Ninja = { id: 1, name: 'Naruto', role: 'Attaquant', element: 'Vent', rarity: 'SSR', level: 12, power: 1240, portrait: 0 };
describe('idle gameplay', () => {
  it('adds the market mirror’s 300 power to both manual and automatic attacks', () => {
    const initial = createGameState();
    expect(resolveAttack(initial, false, 300).health).toBe(304);
    expect(manualAttack(initial, 1000, 0, 300).state.health).toBe(304);
    expect(resolveAttack(initial).health).toBe(307);
  });
  it('manual attacks damage enemies and require 300 milliseconds between strikes', () => {
    const initial = createGameState();
    const first = manualAttack(initial, 1000, 0);
    expect(first.state.health).toBeLessThan(initial.health);
    expect(manualAttack(first.state, 1299, first.lastAttack).state).toBe(first.state);
    expect(manualAttack(first.state, 1300, first.lastAttack).state.health).toBeLessThan(first.state.health);
  });
  it('adds the four original legendaries to the catalog and invocation pools', () => {
    expect(ninjaCatalog.slice(4, 12).map(n => n.name)).toEqual(['Hinata', 'Gaara', 'Itachi', 'Rock Lee', 'Kagaribi', 'Iyori', 'Jafū', 'Shiden']);
    expect(summonFromPool(createGameState(), 'leaf', 4 / 6).ninjas.at(-1)?.name).toBe('Hinata');
    expect(summonFromPool(createGameState(), 'sand', .5).ninjas.at(-1)?.name).toBe('Gaara');
    expect(summonFromPool(createGameState(), 'shadow', .25).ninjas.at(-1)?.name).toBe('Itachi');
    expect(summonFromPool(createGameState(), 'shadow', .45).ninjas.at(-1)?.name).toBe('Rock Lee');
    expect(summonFromPool(createGameState(), 'shadow', .5).ninjas.at(-1)?.name).toBe('Kagaribi');
    expect(summonFromPool(createGameState(), 'shadow', .99).ninjas.at(-1)?.name).toBe('Shiden');
  });
  it('each pool costs 150 gems and cannot summon without them', () => {
    for (const pool of ['leaf', 'sand', 'shadow'] as const) {
      expect(summonFromPool(createGameState(), pool, .5).gems).toBe(700);
      const poor = { ...createGameState(), gems: 149 };
      expect(summonFromPool(poor, pool, .5)).toBe(poor);
    }
  });
  it('ranks progress with RPG levels without replacing existing XP rules', () => {
    expect(playerLevel(1600)).toBe(5);
    expect(rankName(1)).toBe('Genin');
    expect(rankName(5)).toBe('Chūnin');
    expect(rankName(10)).toBe('Jōnin');
    expect(rankName(15)).toBe('Kage');
  });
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
  it('keeps collected chakra as a resource', () => {
    const state = claimLoot(createGameState());
    expect(state.chakra).toBe(120);
    expect(state.idleChakra).toBe(0);
  });
  it('spends exactly 150 gems and merges an owned invocation', () => {
    const state = recruitNinja(createGameState(), ninja, 99);
    expect(state.gems).toBe(700);
    expect(state.ninjas).toHaveLength(4);
    expect(state.ninjas.find(n => n.name === 'Naruto')?.grade).toBe(1);
    expect(state.summons).toBe(1);
  });
  it('auto battles advance stages and award ryō', () => {
    const initial = { ...createGameState(), health: 1 };
    const result = resolveAttack(initial);
    expect(result.stage).toBe(2);
    expect(result.gold).toBe(12680);
    expect(result.wins).toBe(1);
  });
  it('defines evolution paths from rarity and level thresholds', () => {
    expect(evolutionPath({ ...ninja, rarity: 'SR' })).toEqual({ rarity: 'SSR', medals: 12, level: 15 });
    expect(evolutionPath({ ...ninja, rarity: 'SSR' })).toEqual({ rarity: 'UR', medals: 30, level: 30 });
    expect(evolutionPath({ ...ninja, rarity: 'UR' })).toBeNull();
  });
  it('guarantees the featured ninja after forty summons', () => {
    let s = createGameState();
    for (let i = 0; i < 39; i++) s = summonFromPool({ ...s, gems: s.gems + 150 }, 'shadow', 0);
    expect(s.pity).toBe(39);
    const guaranteed = summonFromPool({ ...s, gems: 150 }, 'shadow', 0);
    expect(guaranteed.ninjas.at(-1)?.name).toBe('Itachi');
    expect(guaranteed.pity).toBe(0);
  });
  it('grants a daily login bonus on the first load of a new day', () => {
    const base = createGameState();
    const day = Date.parse('2026-12-03T09:00:00Z');
    const previous = { ...base, lastLoginKey: '2026-12-02', loginStreak: 2, rpg: { ...base.rpg, dailyKey: '2026-12-02' } };
    const restored = restoreIdle(previous, day, day);
    expect(restored.loginStreak).toBe(3);
    expect(restored.gems).toBe(base.gems + 80);
    expect(restored.rpg.dailyKey).toBe('2026-12-03');
  });
  it('merges duplicate summons into soul awakening instead of clones', () => {
    const s = createGameState();
    const merged = summonFromPool(s, 'leaf', 0);
    expect(merged.ninjas).toHaveLength(4);
    const naruto = merged.ninjas.find(n => n.name === 'Naruto');
    expect(naruto?.grade).toBe(1);
    expect(naruto?.power).toBe(Math.round(1240 * 1.08));
    expect(merged.pity).toBe(1);
    const hinata = summonFromPool(merged, 'leaf', 4 / 6);
    expect(hinata.ninjas).toHaveLength(5);
    expect(hinata.ninjas.at(-1)?.name).toBe('Hinata');
  });
  it('extends the campaign to a sixth chapter with a final boss and a twelfth achievement', () => {
    expect(CAMPAIGN).toHaveLength(30);
    const boss = CAMPAIGN.at(-1);
    expect(boss?.chapter).toBe(6);
    expect(boss?.boss).toBe(true);
    const challenge = boss?.challenge;
    expect(challenge && 'level' in challenge ? challenge.level : undefined).toBe(40);
    expect(CAMPAIGN.filter(n => n.chapter === 6).every(n => Boolean(n.challenge))).toBe(true);
    expect(ACHIEVEMENTS.some(a => a.id === 'campaign-30' && a.gems === 500)).toBe(true);
  });
  it('village buildings boost idle yields and experience gains', () => {
    const base = createGameState();
    const fed = idleTick({ ...base, rpg: { ...base.rpg, buildings: { ...base.rpg.buildings, forge: 2, grenier: 3, tower: 2, sanctuaire: 2 } } }, 10);
    expect(fed.idleGold).toBe(base.idleGold + 45);
    expect(fed.idleChakra).toBe(base.idleChakra + 24);
    const taught = rewardGame({ ...base, rpg: { ...base.rpg, buildings: { ...base.rpg.buildings, bibliotheque: 3 } } }, 100, 200);
    expect(taught.rpg.xp).toBe(240);
  });
});
it('recruits every new legendary for 150 gems without changing existing pools', () => {
 for (const [index, name] of ['Jiraiya', 'Tsunade', 'Orochimaru', 'Minato'].entries()) {
  const state = summonFromPool(createGameState(), 'legends', index / 4);
  expect(state.ninjas.at(-1)?.name).toBe(name);
  expect(state.gems).toBe(700);
 }
});
