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