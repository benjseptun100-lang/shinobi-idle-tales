import type { GameState } from './game';
export type StatKey = 'strength' | 'agility' | 'spirit';
export type BuildingKey = 'dojo' | 'forge' | 'tower' | 'grenier' | 'bibliotheque' | 'sanctuaire';
export type RpgState = { xp: number; stats: Record<StatKey, number>; training: StatKey | null; trainingSeconds: number; inventory: string[]; weapon: string | null; artifact: string | null; buildings: Record<BuildingKey, number>; quests: string[]; gamesWon: number; dailyKey: string; dailyWins: number; dailyUpgrades: number; dailyLoot: boolean };
export const createRpgState = (): RpgState => ({ xp: 0, stats: { strength: 10, agility: 10, spirit: 10 }, training: null, trainingSeconds: 0, inventory: ['kunai', 'charm'], weapon: 'kunai', artifact: 'charm', buildings: { dojo: 1, forge: 1, tower: 1, grenier: 1, bibliotheque: 1, sanctuaire: 1 }, quests: [], gamesWon: 0, dailyKey: '', dailyWins: 0, dailyUpgrades: 0, dailyLoot: false });
export const items = [
 { id: 'kunai', name: 'Kunai de l’académie', kind: 'weapon', rarity: 'Commun', power: 40, price: 400, level: 1 },
 { id: 'charm', name: 'Talisman de la feuille', kind: 'artifact', rarity: 'Commun', power: 30, price: 500, level: 1 },
 { id: 'katana', name: 'Katana du vent', kind: 'weapon', rarity: 'Rare', power: 180, price: 1800, level: 3 },
 { id: 'scroll', name: 'Parchemin du chakra', kind: 'artifact', rarity: 'Rare', power: 140, price: 1500, level: 3 },
 { id: 'shuriken_shadow', name: 'Fūma Shuriken de l’Ombre', kind: 'weapon', rarity: 'Rare', power: 245, price: 2400, level: 4 },
 { id: 'bell_tactician', name: 'Clochettes d’Argent', kind: 'artifact', rarity: 'Rare', power: 195, price: 2100, level: 4 },
 { id: 'blade', name: 'Lame de l’éclair', kind: 'weapon', rarity: 'Épique', power: 380, price: 4200, level: 6 },
 { id: 'mirror', name: 'Miroir des anciens', kind: 'artifact', rarity: 'Épique', power: 300, price: 3600, level: 6 },
 { id: 'kunai_hiraishin', name: 'Kunai de l’Éclair Divin', kind: 'weapon', rarity: 'Légendaire', power: 640, price: 7800, level: 8 },
 { id: 'seal_byakugo', name: 'Sceau des Cent Forces', kind: 'artifact', rarity: 'Légendaire', power: 520, price: 6800, level: 8 },
 { id: 'fan_warlord', name: 'Éventail du Conquérant', kind: 'weapon', rarity: 'Légendaire', power: 880, price: 11500, level: 10 },
 { id: 'robe_sage', name: 'Cape de l’Ermite Pourpre', kind: 'artifact', rarity: 'Légendaire', power: 720, price: 9800, level: 10 },
] as const;
export const getItem = (id: string | null) => items.find(i => i.id === id);
export const playerLevel = (xp: number) => Math.floor(Math.sqrt(xp / 100)) + 1;
export const rankName = (level: number) => level >= 15 ? 'Kage' : level >= 10 ? 'Jōnin' : level >= 5 ? 'Chūnin' : 'Genin';
export const xpGoal = (level: number) => level * level * 100;
export const playerPower = (r: RpgState) => r.stats.strength * 4 + r.stats.agility * 3 + r.stats.spirit * 4 + (getItem(r.weapon)?.power ?? 0) + (getItem(r.artifact)?.power ?? 0);
export const trainingCost = (r: RpgState, key: StatKey) => r.stats[key] * 5;
export const trainingDuration = (r: RpgState) => Math.max(10, 35 - r.buildings.dojo * 5);
export function startTraining(s: GameState, key: StatKey): GameState { const cost = trainingCost(s.rpg, key); if (s.rpg.training || s.chakra < cost) return s; return { ...s, chakra: s.chakra - cost, rpg: { ...s.rpg, training: key, trainingSeconds: trainingDuration(s.rpg) } }; }
export function tickRpg(s: GameState, seconds = 1): GameState { if (!s.rpg.training) return s; const remaining = Math.max(0, s.rpg.trainingSeconds - seconds); if (remaining > 0) return { ...s, rpg: { ...s.rpg, trainingSeconds: remaining } }; return { ...s, rpg: { ...s.rpg, xp: s.rpg.xp + 30, stats: { ...s.rpg.stats, [s.rpg.training]: s.rpg.stats[s.rpg.training] + 2 }, training: null, trainingSeconds: 0 } }; }
export function equipItem(s: GameState, id: string): GameState { const item = getItem(id); if (!item || !s.rpg.inventory.includes(id) || playerLevel(s.rpg.xp) < item.level) return s; return { ...s, rpg: { ...s.rpg, [item.kind]: id } }; }
export function tradeNpc(s: GameState, id: string, sell = false): GameState { const item = getItem(id); if (!item) return s; if (!sell) { if (s.gold < item.price || playerLevel(s.rpg.xp) < item.level) return s; return { ...s, gold: s.gold - item.price, rpg: { ...s.rpg, inventory: [...s.rpg.inventory, id] } }; } const index = s.rpg.inventory.indexOf(id); if (index < 0) return s; const inventory = [...s.rpg.inventory]; inventory.splice(index, 1); return { ...s, gold: s.gold + Math.floor(item.price / 2), rpg: { ...s.rpg, inventory, weapon: inventory.includes(id) ? s.rpg.weapon : s.rpg.weapon === id ? null : s.rpg.weapon, artifact: inventory.includes(id) ? s.rpg.artifact : s.rpg.artifact === id ? null : s.rpg.artifact } }; }
export const buildings = [ { id: 'dojo' as const, name: 'Dojo', description: 'Entraînements plus rapides', requirement: 1 }, { id: 'forge' as const, name: 'Forge', description: 'Production de ryō accrue', requirement: 2 }, { id: 'tower' as const, name: 'Tour du village', description: 'Production de chakra accrue', requirement: 3 }, { id: 'grenier' as const, name: 'Grenier du village', description: 'Récolte de ryō passive accrue', requirement: 4 }, { id: 'bibliotheque' as const, name: 'Bibliothèque des sceaux', description: 'Savoir préservé : gains d’expérience accrus', requirement: 5 }, { id: 'sanctuaire' as const, name: 'Sanctuaire des esprits', description: 'Flux de chakra du village accru', requirement: 6 } ];
export const buildingCost = (level: number) => level * 800;
export function improveBuilding(s: GameState, key: BuildingKey): GameState { const building = buildings.find(b => b.id === key); const level = s.rpg.buildings[key] ?? 1; if (!building || level >= 5 || playerLevel(s.rpg.xp) < building.requirement || s.gold < buildingCost(level)) return s; return { ...s, gold: s.gold - buildingCost(level), rpg: { ...s.rpg, buildings: { ...s.rpg.buildings, [key]: level + 1 } } }; }
export const npcQuests = [
 { id: 'iruka', npc: 'Iruka', name: 'Premiers pas', level: 1, objective: 'Remporter 3 combats', target: 3, metric: 'wins', gold: 350, xp: 120 },
 { id: 'tenten', npc: 'Tenten', name: 'Un équipement digne de vous', level: 2, objective: 'Posséder 3 pièces d’équipement', target: 3, metric: 'inventory', gold: 500, xp: 160 },
 { id: 'lee', npc: 'Rock Lee', name: 'La voie de l’effort', level: 3, objective: 'Atteindre 14 en force', target: 14, metric: 'strength', gold: 650, xp: 240 },
 { id: 'tsunade', npc: 'Tsunade', name: 'Un village plus fort', level: 4, objective: 'Améliorer le dojo au niveau 3', target: 3, metric: 'dojo', gold: 900, xp: 350 },
 { id: 'kakashi', npc: 'Kakashi', name: 'L’épreuve des clochettes', level: 5, objective: 'Remporter 5 mini-jeux', target: 5, metric: 'games', gold: 1200, xp: 500 },
] as const;
export function questProgress(s: GameState, metric: string): number { return metric === 'wins' ? s.wins : metric === 'inventory' ? s.rpg.inventory.length : metric === 'strength' ? s.rpg.stats.strength : metric === 'dojo' ? s.rpg.buildings.dojo : s.rpg.gamesWon; }
export function claimNpcQuest(s: GameState, id: string): GameState { const quest = npcQuests.find(q => q.id === id); if (!quest || s.rpg.quests.includes(id) || playerLevel(s.rpg.xp) < quest.level || questProgress(s, quest.metric) < quest.target) return s; return { ...s, gold: s.gold + quest.gold, rpg: { ...s.rpg, xp: s.rpg.xp + Math.round(quest.xp * (1 + 0.1 * ((s.rpg.buildings.bibliotheque ?? 1) - 1))), quests: [...s.rpg.quests, id] } }; }
export function resetDaily(s: GameState, now: number): GameState { const key = new Date(now).toISOString().slice(0, 10); if (s.rpg.dailyKey === key) return s; return { ...s, missionClaimed: false, rpg: { ...s.rpg, dailyKey: key, dailyWins: 0, dailyUpgrades: 0, dailyLoot: false } }; }
export function claimDaily(s: GameState): GameState { if (s.missionClaimed || s.rpg.dailyWins < 3 || s.rpg.dailyUpgrades < 1 || !s.rpg.dailyLoot) return s; return { ...s, gems: s.gems + 150, missionClaimed: true }; }
export const WEEKLY_RAID_MILESTONES = [
  { wins: 1, gems: 60, medals: 2, label: 'Éclaireur hebdomadaire' },
  { wins: 3, gems: 120, medals: 4, label: 'Avant-garde du raid' },
  { wins: 5, gems: 220, medals: 8, label: 'Fléau des titans' },
] as const;
export const guildLevel = (xp = 0) => Math.min(10, Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1);
export const guildNextLevelXp = (level: number) => level >= 10 ? 8100 : level * level * 100;
export const guildPowerBonus = (xp = 0) => (guildLevel(xp) - 1) * 0.03;
export const guildIdleBonus = (xp = 0) => (guildLevel(xp) - 1) * 0.05;
export function isoWeekKey(now: number): string {
  const date = new Date(now);
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((utc.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}
export function idleTick(s: GameState, seconds = 1): GameState {
  const elapsed = Math.max(0, Math.min(28800, Math.floor(seconds)));
  const guildMult = 1 + guildIdleBonus(s.guild?.xp ?? 0);
  const goldGain = Math.round(elapsed * (1 + (s.rpg.buildings.forge ?? 1)) * (1 + 0.25 * ((s.rpg.buildings.grenier ?? 1) - 1)) * (s.hunts?.rogues.includes('hozan') ? 1.2 : 1) * guildMult);
  const chakraGain = Math.round(elapsed * (s.rpg.buildings.tower ?? 1) * (1 + 0.2 * ((s.rpg.buildings.sanctuaire ?? 1) - 1)) * (s.hunts?.rogues.includes('reiko') ? 1.2 : 1) * guildMult);
  return tickRpg({ ...s, seconds: s.seconds + elapsed, idleGold: s.idleGold + goldGain, idleChakra: s.idleChakra + chakraGain }, elapsed);
}
export function restoreIdle(s: GameState, savedAt: number, now: number): GameState {
  const ticked = idleTick(s, Math.max(0, Math.floor((now - savedAt) / 1000)));
  const key = new Date(now).toISOString().slice(0, 10);
  if (s.rpg.dailyKey === key) return resetDaily(ticked, now);
  const yesterday = new Date(now - 86400000).toISOString().slice(0, 10);
  const streak = (s.lastLoginKey ?? '') === yesterday ? (s.loginStreak ?? 0) + 1 : 1;
  const bonuses: { gems?: number; potion?: number; scroll?: number; medal?: number }[] = [{ gems: 60 }, { potion: 1 }, { gems: 80 }, { scroll: 1 }, { gems: 100 }, { medal: 2 }, { gems: 150 }];
  const bonus = bonuses[(streak - 1) % 7] ?? {};
  const items = { ...s.items };
  if (bonus.potion) items.potion = (items.potion ?? 0) + bonus.potion;
  if (bonus.scroll) items.scroll = (items.scroll ?? 0) + bonus.scroll;
  if (bonus.medal) items.medal = (items.medal ?? 0) + bonus.medal;
  return resetDaily({ ...ticked, gems: s.gems + (bonus.gems ?? 0), items, loginStreak: streak, lastLoginKey: key }, now);
}
export function rewardGame(s: GameState, gold: number, xp: number): GameState { return { ...s, gold: s.gold + gold, rpg: { ...s.rpg, xp: s.rpg.xp + Math.round(xp * (1 + 0.1 * ((s.rpg.buildings.bibliotheque ?? 1) - 1)) * (s.hunts?.rogues.includes('miyu') ? 1.1 : 1)), gamesWon: s.rpg.gamesWon + 1 } }; }
export const VIP_PRICE_CENTS = 699;
