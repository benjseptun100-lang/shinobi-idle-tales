import { z } from 'zod';
import type { GameState } from './game';
import { createRpgState } from './rpg';

const counter = z.number().finite().int().nonnegative();
const talentRank = counter.max(3).optional();
const talentsSchema = z.object({ chakra_flow: talentRank, chakra_surge: talentRank, ninjutsu_focus: talentRank, ninjutsu_mastery: talentRank, seal_apex: talentRank });
const ninjaSchema = z.object({ id: counter, name: z.string(), role: z.string(), element: z.string(), rarity: z.string(), level: counter.min(1), power: counter, portrait: counter.max(15), grade: counter.optional(), talents: talentsSchema.optional() });
const stateSchema = z.object({
  ninjas: z.array(ninjaSchema).min(4).max(10000), gold: counter, gems: counter,
  chakra: counter.default(0), stage: counter.min(1), health: z.number().finite().positive(), wins: counter,
  upgrades: counter, summons: counter, seconds: counter, idleGold: counter, idleChakra: counter,
  claimed: z.boolean(), missionClaimed: z.boolean(),
  profile: z.object({ codename: z.string().max(24), title: z.string().max(40), emblem: z.enum(['leaf', 'flame', 'moon']), accent: z.enum(['gold', 'cyan', 'green']) }).default({ codename: 'Shinobi', title: 'Genin prometteur', emblem: 'leaf', accent: 'gold' }),
  minigames: z.object({ reflexBest: counter, scrollScore: counter }).default({ reflexBest: 0, scrollScore: 0 }),
  campaign: z.object({ progress: counter }).default({ progress: 0 }),
  items: z.object({ medal: counter.optional(), potion: counter.optional(), scroll: counter.optional(), rareScroll: counter.optional() }).default({}),
  pity: counter.optional(),
  achievements: z.array(z.string().max(24)).max(100).default([]),
  loginStreak: counter.optional(),
  lastLoginKey: z.string().optional(),
  guildBosses: counter.optional(),
  guildBossKey: z.string().optional(),
  hunts: z.object({ spirits: z.array(z.string().max(24)).max(100), rogues: z.array(z.string().max(24)).max(100) }).optional(),
  rpg: z.object({ xp: counter, stats: z.object({ strength: counter, agility: counter, spirit: counter }), training: z.enum(['strength', 'agility', 'spirit']).nullable(), trainingSeconds: counter, inventory: z.array(z.string()).max(10000), weapon: z.string().nullable(), artifact: z.string().nullable(), buildings: z.object({ dojo: counter.min(1).max(5), forge: counter.min(1).max(5), tower: counter.min(1).max(5), grenier: counter.min(1).max(5).optional(), bibliotheque: counter.min(1).max(5).optional(), sanctuaire: counter.min(1).max(5).optional() }), quests: z.array(z.string()), gamesWon: counter, dailyKey: z.string(), dailyWins: counter, dailyUpgrades: counter, dailyLoot: z.boolean() }).default(createRpgState),
});
export type GameSave = { version: 1; savedAt: number; state: GameState };
const saveSchema = z.object({ version: z.literal(1), savedAt: counter, state: stateSchema });
export function parseSave(value: unknown): GameSave | null {
  const parsed = saveSchema.safeParse(value);
  if (!parsed.success) return null;
  // Zod types optional keys as `T | undefined`; drop absent ones so the save matches GameState under exactOptionalPropertyTypes.
  const ninjas = parsed.data.state.ninjas.map(({ grade, talents, ...n }) => {
    const ranks = Object.fromEntries(Object.entries(talents ?? {}).filter(([, rank]) => rank !== undefined && rank > 0));
    return { ...n, ...(grade === undefined ? {} : { grade }), ...(Object.keys(ranks).length ? { talents: ranks } : {}) };
  });
  return { ...parsed.data, state: { ...parsed.data.state, ninjas } } as GameSave;
}
export function chooseSave(local: GameSave | null, cloud: GameSave | null): GameSave | null {
  if (!local) return cloud;
  if (!cloud) return local;
  return local.savedAt > cloud.savedAt ? local : cloud;
}
export const saveKey = (userId: string | null) => `shinobi-progress-v1:${userId ?? 'guest'}`;