export const CAMPAIGN: CampaignNode[] = [
  { id: 1, name: 'Sentier des Feuilles', chapter: 1, need: 1500, gold: 600, gems: 20, items: { potion: 1 } },
  { id: 2, name: 'Le Ruisseau Murmure', chapter: 1, need: 2500, gold: 800, gems: 25 },
  { id: 3, name: 'Bosquet des Ombres', chapter: 1, need: 4000, gold: 1000, gems: 25, items: { scroll: 1 } , challenge: { type: 'element', element: 'Vent' } },
  { id: 4, name: 'Autel de Mousse', chapter: 1, need: 6000, gold: 1200, gems: 30, items: { potion: 1 } , challenge: { type: 'level', level: 8 } },
  { id: 5, name: 'Le Sanglier de Fer', chapter: 1, need: 8000, gold: 2000, gems: 50, items: { medal: 3 }, boss: true , challenge: { type: 'element', element: 'Terre' } },
  { id: 6, name: 'Gué des Lanternes', chapter: 2, need: 10000, gold: 1600, gems: 30 , challenge: { type: 'level', level: 10 } },
  { id: 7, name: 'La Brace du Milieu', chapter: 2, need: 13000, gold: 2000, gems: 35, items: { scroll: 1 } , challenge: { type: 'element', element: 'Foudre' } },
  { id: 8, name: 'Le Miroir de Brume', chapter: 2, need: 16000, gold: 2400, gems: 35, items: { potion: 1 } , challenge: { type: 'rarity', rarity: 'SSR' } },
  { id: 9, name: 'Chemin des Échos', chapter: 2, need: 20000, gold: 2800, gems: 40 , challenge: { type: 'level', level: 12 } },
  { id: 10, name: 'Le Serpent-Garde', chapter: 2, need: 24000, gold: 4000, gems: 70, items: { medal: 5 }, boss: true , challenge: { type: 'element', element: 'Vent' } },
  { id: 11, name: 'Porte des Sceaux', chapter: 3, need: 29000, gold: 3600, gems: 45, items: { potion: 1 } , challenge: { type: 'element', element: 'Feu' } },
  { id: 12, name: 'Galerie des Lames', chapter: 3, need: 34000, gold: 4200, gems: 50, items: { scroll: 2 } , challenge: { type: 'level', level: 16 } },
  { id: 13, name: 'Le Puits de Chakra', chapter: 3, need: 40000, gold: 4800, gems: 55 , challenge: { type: 'element', element: 'Terre' } },
  { id: 14, name: 'Salle du Trône Brisé', chapter: 3, need: 47000, gold: 5400, gems: 60, items: { potion: 1 } , challenge: { type: 'level', level: 17 } },
  { id: 15, name: 'Le Renégat Masqué', chapter: 3, need: 55000, gold: 8000, gems: 120, items: { medal: 8, scroll: 2 }, boss: true , challenge: { type: 'level', level: 18 } },
  { id: 16, name: 'Vallée des Cendres', chapter: 4, need: 63000, gold: 6000, gems: 65, items: { potion: 1 } , challenge: { type: 'element', element: 'Feu' } },
  { id: 17, name: 'Pont des Corbeaux', chapter: 4, need: 72000, gold: 6800, gems: 70 , challenge: { type: 'level', level: 20 } },
  { id: 18, name: 'La Forge Silencieuse', chapter: 4, need: 82000, gold: 7600, gems: 75, items: { scroll: 2 } , challenge: { type: 'element', element: 'Taijutsu' } },
  { id: 19, name: 'Escalier des Étoiles', chapter: 4, need: 95000, gold: 8800, gems: 85, items: { potion: 1 } , challenge: { type: 'rarity', rarity: 'SSR' } },
  { id: 20, name: 'La Guêpe Écarlate', chapter: 4, need: 110000, gold: 12000, gems: 150, items: { medal: 12 }, boss: true , challenge: { type: 'element', element: 'Foudre' } },
  { id: 21, name: 'Dune de Sel Blanc', chapter: 5, need: 128000, gold: 9600, gems: 90 , challenge: { type: 'level', level: 22 } },
  { id: 22, name: 'Le Temple Englouti', chapter: 5, need: 148000, gold: 10800, gems: 100, items: { scroll: 2 } , challenge: { type: 'element', element: 'Vent' } },
  { id: 23, name: 'Cratère de Minuit', chapter: 5, need: 170000, gold: 12000, gems: 110, items: { potion: 1 } , challenge: { type: 'rarity', rarity: 'SSR' } },
  { id: 24, name: 'Chambre des Mirages', chapter: 5, need: 195000, gold: 13500, gems: 120 , challenge: { type: 'level', level: 25 } },
  { id: 25, name: 'Le Shōgun d’Argile', chapter: 5, need: 225000, gold: 20000, gems: 300, items: { medal: 15, scroll: 3 }, boss: true , challenge: { type: 'level', level: 30 } },
];
export type SkillDef = { name: string; kanji: string; cost: number; mult: number; cd: number; minLevel: number };
export const SKILLS: Record<string, SkillDef> = {
  Feu: { name: 'Braise Éternelle', kanji: '炎', cost: 45, mult: 3, cd: 12000, minLevel: 10 },
  Foudre: { name: 'Éclair Traçant', kanji: '雷', cost: 35, mult: 2, cd: 8000, minLevel: 5 },
  Terre: { name: 'Poing Sismique', kanji: '岩', cost: 40, mult: 2.5, cd: 10000, minLevel: 8 },
  Vent: { name: 'Lame Cyclone', kanji: '風', cost: 40, mult: 2.2, cd: 9000, minLevel: 6 },
  Taijutsu: { name: 'Danse des Cent Poings', kanji: '拳', cost: 30, mult: 1.8, cd: 7000, minLevel: 4 },
};
export function evolutionPath(ninja: Ninja): { rarity: string; medals: number; level: number } | null {
  if (ninja.rarity === 'SR') return { rarity: 'SSR', medals: 12, level: 15 };
  if (ninja.rarity === 'SSR') return { rarity: 'UR', medals: 30, level: 30 };
  return null;
}
export type Achievement = { id: string; name: string; target: number; metric: 'wins' | 'stage' | 'summons' | 'upgrades' | 'campaign' | 'games'; gems: number };
export const ACHIEVEMENTS: Achievement[] = [
  { id: 'wins-10', name: 'Premier sang', target: 10, metric: 'wins', gems: 50 },
  { id: 'wins-100', name: 'Cent victoires', target: 100, metric: 'wins', gems: 150 },
  { id: 'stage-10', name: 'Au-delà du premier chapitre', target: 10, metric: 'stage', gems: 60 },
  { id: 'stage-25', name: 'Étapes profondes', target: 25, metric: 'stage', gems: 120 },
  { id: 'summon-5', name: 'Cinq liens', target: 5, metric: 'summons', gems: 60 },
  { id: 'summon-20', name: 'Collectionneur', target: 20, metric: 'summons', gems: 150 },
  { id: 'upgrades-25', name: 'Maître du dojo', target: 25, metric: 'upgrades', gems: 80 },
  { id: 'campaign-5', name: 'Le Sanglier de Fer vaincu', target: 5, metric: 'campaign', gems: 100 },
  { id: 'campaign-15', name: 'Le Renégat Masqué vaincu', target: 15, metric: 'campaign', gems: 250 },
  { id: 'campaign-25', name: 'Le Shōgun d’Argile vaincu', target: 25, metric: 'campaign', gems: 400 },
  { id: 'games-10', name: 'Dix défis du dojo', target: 10, metric: 'games', gems: 80 },
];
export function achievementProgress(s: GameState, a: Achievement): number {
  if (a.metric === 'wins') return s.wins;
  if (a.metric === 'stage') return s.stage;
  if (a.metric === 'summons') return s.summons;
  if (a.metric === 'upgrades') return s.upgrades;
  if (a.metric === 'campaign') return s.campaign?.progress ?? 0;
  return s.rpg.gamesWon;
}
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
  campaign?: { progress: number };
  items?: Record<string, number>;
  pity?: number;
  achievements?: string[];
  loginStreak?: number;
  lastLoginKey?: string;
  rpg: RpgState;
};
export function createGameState(): GameState {
  return { ninjas: initialNinjas.map(n => ({ ...n })), gold: 12480, gems: 850, chakra: 0, stage: 1, health: enemyHealth(1), wins: 0, upgrades: 0, summons: 0, seconds: 0, idleGold: 240, idleChakra: 120, claimed: false, missionClaimed: false, profile: { codename: 'Shinobi', title: 'Genin prometteur', emblem: 'leaf', accent: 'gold' }, minigames: { reflexBest: 0, scrollScore: 0 }, campaign: { progress: 0 }, items: {}, pity: 0, achievements: [], loginStreak: 0, lastLoginKey: '', rpg: createRpgState() };
}
export function resolveAttack(s: GameState, ultimate = false, marketPower = 0, mult = 1): GameState {
  const power = s.ninjas.slice(0, 4).reduce((sum, n) => sum + n.power, playerPower(s.rpg)) + Math.max(0, marketPower);
  const health = s.health - battleDamage(power, ultimate, mult);
  return health <= 0 ? { ...s, stage: s.stage + 1, health: enemyHealth(s.stage + 1), gold: s.gold + stageReward(s.stage), chakra: s.chakra + 8, wins: s.wins + 1, rpg: { ...s.rpg, xp: s.rpg.xp + 40, dailyWins: s.rpg.dailyWins + 1 } } : { ...s, health };
}
export function claimLoot(s: GameState): GameState {
  return { ...s, gold: s.gold + s.idleGold, chakra: s.chakra + s.idleChakra, idleGold: 0, idleChakra: 0, seconds: 0, claimed: true, rpg: { ...s.rpg, dailyLoot: true } };
}
export function recruitNinja(s: GameState, template: Ninja, id: number): GameState {
  if (s.gems < 150) return s;
  return { ...s, gems: s.gems - 150, summons: s.summons + 1, ninjas: [...s.ninjas, { ...template, id, level: 1, power: 200 }] };
}