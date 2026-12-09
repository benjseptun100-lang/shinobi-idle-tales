import { createRpgState, playerPower, type RpgState } from './rpg';
export type Ninja = { id: number; name: string; role: string; element: string; rarity: string; level: number; power: number; portrait: number };
export const initialNinjas: Ninja[] = [
  { id: 1, name: 'Naruto', role: 'Attaquant', element: 'Vent', rarity: 'SSR', level: 12, power: 1240, portrait: 0 },
  { id: 2, name: 'Sasuke', role: 'Assassin', element: 'Foudre', rarity: 'SSR', level: 10, power: 1180, portrait: 1 },
  { id: 3, name: 'Sakura', role: 'Soutien', element: 'Terre', rarity: 'SR', level: 10, power: 860, portrait: 2 },
  { id: 4, name: 'Kakashi', role: 'Tacticien', element: 'Foudre', rarity: 'SSR', level: 14, power: 1560, portrait: 3 },
];
export const ninjaCatalog: Ninja[] = [...initialNinjas,
  { id: 5, name: 'Hinata', role: 'Protectrice', element: 'Vent', rarity: 'SR', level: 1, power: 200, portrait: 4 },
  { id: 6, name: 'Gaara', role: 'Gardien', element: 'Terre', rarity: 'SSR', level: 1, power: 200, portrait: 5 },
  { id: 7, name: 'Itachi', role: 'Illusionniste', element: 'Feu', rarity: 'SSR', level: 1, power: 200, portrait: 6 },
  { id: 8, name: 'Rock Lee', role: 'Combattant', element: 'Taijutsu', rarity: 'SR', level: 1, power: 200, portrait: 7 },
  { id: 9, name: 'Kagaribi', role: 'Ermite', element: 'Feu', rarity: 'SSR', level: 1, power: 200, portrait: 8 },
  { id: 10, name: 'Iyori', role: 'Guérisseuse', element: 'Terre', rarity: 'SSR', level: 1, power: 200, portrait: 9 },
  { id: 11, name: 'Jafū', role: 'Renégat', element: 'Vent', rarity: 'SSR', level: 1, power: 200, portrait: 10 },
  { id: 12, name: 'Shiden', role: 'Éclaireur', element: 'Foudre', rarity: 'UR', level: 1, power: 200, portrait: 11 },
];
export const summonPools = [
  { id: 'leaf', name: 'Volonté de la Feuille', subtitle: 'Les liens de Konoha', portraits: [0, 1, 2, 3, 4, 7], featured: 4 },
  { id: 'sand', name: 'Gardiens du Sable', subtitle: 'Terre, défense et détermination', portraits: [2, 4, 5, 7], featured: 5 },
  { id: 'shadow', name: 'Ombres légendaires', subtitle: 'Illusions et maîtres de la foudre', portraits: [1, 3, 6, 7, 8, 9, 10, 11], featured: 6 },
] as const;
export type SummonPoolId = typeof summonPools[number]['id'];
export function summonFromPool(s: GameState, poolId: SummonPoolId, roll: number): GameState {
  const pool = summonPools.find(p => p.id === poolId);
  if (!pool || !Number.isFinite(roll) || roll < 0 || roll >= 1 || s.ninjas.length >= 10000) return s;
  const portrait = pool.portraits[Math.floor(roll * pool.portraits.length)];
  const template = ninjaCatalog.find(n => n.portrait === portrait);
  return template ? recruitNinja(s, template, Math.max(0, ...s.ninjas.map(n => n.id)) + 1) : s;
}
export const MANUAL_ATTACK_COOLDOWN = 300;
export function manualAttack(s: GameState, now: number, lastAttack: number, marketPower = 0) {
  if (!Number.isFinite(now) || now - lastAttack < MANUAL_ATTACK_COOLDOWN) return { state: s, lastAttack };
  return { state: resolveAttack(s, false, marketPower), lastAttack: now };
}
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
export function resolveAttack(s: GameState, ultimate = false, marketPower = 0): GameState {
  const power = s.ninjas.slice(0, 4).reduce((sum, n) => sum + n.power, playerPower(s.rpg)) + Math.max(0, marketPower);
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