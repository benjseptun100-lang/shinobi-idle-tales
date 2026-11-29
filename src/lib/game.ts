import { createRpgState, playerPower, type RpgState } from './rpg';
export type Ninja = { id: number; name: string; role: string; element: string; rarity: string; level: number; power: number; portrait: number };
export const initialNinjas: Ninja[] = [
  { id: 1, name: 'Naruto', role: 'Attaquant', element: 'Vent', rarity: 'SSR', level: 12, power: 1240, portrait: 0 },
  { id: 2, name: 'Sasuke', role: 'Assassin', element: 'Foudre', rarity: 'SSR', level: 10, power: 1180, portrait: 1 },
  { id: 3, name: 'Sakura', role: 'Soutien', element: 'Terre', rarity: 'SR', level: 10, power: 860, portrait: 2 },
  { id: 4, name: 'Kakashi', role: 'Tacticien', element: 'Foudre', rarity: 'SSR', level: 14, power: 1560, portrait: 3 },
];
export const upgradeCost = (level: number) => level * 40;
export const battleDamage = (power: number, ultimate = false) => Math.round(power / 95) * (ultimate ? 4 : 1);
export const enemyHealth = (stage: number) => 300 + stage * 60;
export const stageReward = (stage: number) => 180 + stage * 20;
export function upgradeNinja(ninja: Ninja, gold: number) {
  const cost = upgradeCost(ninja.level);
  if (gold < cost) return { ninja, gold, success: false };
  return { ninja: { ...ninja, level: ninja.level + 1, power: ninja.power + 100 }, gold: gold - cost, success: true };
}

export type GameState = {
  ninjas: Ninja[]; gold: number; gems: number; chakra: number; stage: number; health: number;
  wins: number; upgrades: number; summons: number; seconds: number; idleGold: number;
  idleChakra: number; claimed: boolean; missionClaimed: boolean;
  profile: { codename: string; title: string; emblem: 'leaf' | 'flame' | 'moon'; accent: 'gold' | 'cyan' | 'green' };
  minigames: { reflexBest: number; scrollScore: number };
  rpg: RpgState;
};
export function createGameState(): GameState {
  return { ninjas: initialNinjas.map(n => ({ ...n })), gold: 12480, gems: 850, chakra: 0, stage: 1, health: enemyHealth(1), wins: 0, upgrades: 0, summons: 0, seconds: 0, idleGold: 240, idleChakra: 120, claimed: false, missionClaimed: false, profile: { codename: 'Shinobi', title: 'Genin prometteur', emblem: 'leaf', accent: 'gold' }, minigames: { reflexBest: 0, scrollScore: 0 }, rpg: createRpgState() };
}
export function resolveAttack(s: GameState, ultimate = false): GameState {
  const power = s.ninjas.slice(0, 4).reduce((sum, n) => sum + n.power, playerPower(s.rpg));
  const health = s.health - battleDamage(power, ultimate);
  return health <= 0 ? { ...s, stage: s.stage + 1, health: enemyHealth(s.stage + 1), gold: s.gold + stageReward(s.stage), wins: s.wins + 1, rpg: { ...s.rpg, xp: s.rpg.xp + 40, dailyWins: s.rpg.dailyWins + 1 } } : { ...s, health };
}
export function claimLoot(s: GameState): GameState {
  return { ...s, gold: s.gold + s.idleGold, chakra: s.chakra + s.idleChakra, idleGold: 0, idleChakra: 0, seconds: 0, claimed: true, rpg: { ...s.rpg, dailyLoot: true } };
}
export function recruitNinja(s: GameState, template: Ninja, id: number): GameState {
  if (s.gems < 150) return s;
  return { ...s, gems: s.gems - 150, summons: s.summons + 1, ninjas: [...s.ninjas, { ...template, id, level: 1, power: 200 }] };
}