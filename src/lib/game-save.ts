import { z } from 'zod';
import type { GameState } from './game';
import { createRpgState } from './rpg';

const counter = z.number().finite().int().nonnegative();
const talentsSchema = z.object({
  chakra_flow: counter.max(3).optional(),
  chakra_surge: counter.max(3).optional(),
  ninjutsu_focus: counter.max(3).optional(),
  ninjutsu_mastery: counter.max(2).optional(),
  seal_apex: counter.max(1).optional(),
});
const ninjaSchema = z.object({
  id: counter,
  name: z.string(),
  role: z.string(),
  element: z.string(),
  rarity: z.string(),
  level: counter.min(1),
  power: counter,
  // Portraits 12–15 were recruitable in earlier releases. Keep owned heroes intact.
  portrait: counter.max(23),
  grade: counter.optional(),
  transcendence: counter.max(5).optional(),
  talents: talentsSchema.optional(),
});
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
  guild: z.object({
    xp: counter,
    lastContributionKey: z.string().max(16).optional(),
    weekKey: z.string().max(16).optional(),
    weeklyBossWins: counter.optional(),
    weeklyClaims: z.array(counter).max(10).optional(),
  }).optional(),
  hunts: z.object({ spirits: z.array(z.string().max(24)).max(100), rogues: z.array(z.string().max(24)).max(100) }).optional(),
  expeditions: z.array(z.object({
    id: z.string().max(48),
    missionId: z.enum(['mist_trail', 'broken_seal', 'obsidian_archives', 'astral_sanctuary']),
    ninjaIds: z.array(counter).min(1).max(2),
    startedAt: counter,
    endsAt: counter,
    bonusChancePct: counter.max(100),
  })).max(3).optional(),
  prestige: z.object({
    seals: counter,
    ascensions: counter,
    spentSeals: counter.optional(),
    relics: z.object({
      fortune: counter.max(5).optional(),
      chrono: counter.max(5).optional(),
      blade: counter.max(5).optional(),
      lantern: counter.max(5).optional(),
    }).optional(),
  }).optional(),
  rpg: z.object({ xp: counter, stats: z.object({ strength: counter, agility: counter, spirit: counter }), training: z.enum(['strength', 'agility', 'spirit']).nullable(), trainingSeconds: counter, inventory: z.array(z.string()).max(10000), weapon: z.string().nullable(), artifact: z.string().nullable(), buildings: z.object({ dojo: counter.min(1).max(5), forge: counter.min(1).max(5), tower: counter.min(1).max(5), grenier: counter.min(1).max(5).optional(), bibliotheque: counter.min(1).max(5).optional(), sanctuaire: counter.min(1).max(5).optional() }), quests: z.array(z.string()), gamesWon: counter, dailyKey: z.string(), dailyWins: counter, dailyUpgrades: counter, dailyLoot: z.boolean() }).default(createRpgState),
});
export type GameSave = { version: 1; savedAt: number; state: GameState };
const saveSchema = z.object({ version: z.literal(1), savedAt: counter, state: stateSchema });
export function parseSave(value: unknown): GameSave | null {
  const parsed = saveSchema.safeParse(value);
  if (!parsed.success) return null;
  // Zod types optional keys as `T | undefined`; drop absent ones so the save matches GameState under exactOptionalPropertyTypes.
  const ninjas = parsed.data.state.ninjas.map(({ grade, transcendence, talents, ...n }) => {
    const cleanTalents = talents
      ? Object.fromEntries(Object.entries(talents).filter(([, v]) => v !== undefined && v > 0))
      : undefined;
    return {
      ...n,
      ...(grade !== undefined ? { grade } : {}),
      ...(transcendence !== undefined ? { transcendence } : {}),
      ...(cleanTalents && Object.keys(cleanTalents).length > 0 ? { talents: cleanTalents } : {}),
    };
  });
  const rawGuild = parsed.data.state.guild;
  const guild = rawGuild
    ? {
        xp: rawGuild.xp,
        ...(rawGuild.lastContributionKey !== undefined ? { lastContributionKey: rawGuild.lastContributionKey } : {}),
        ...(rawGuild.weekKey !== undefined ? { weekKey: rawGuild.weekKey } : {}),
        ...(rawGuild.weeklyBossWins !== undefined ? { weeklyBossWins: rawGuild.weeklyBossWins } : {}),
        ...(rawGuild.weeklyClaims !== undefined ? { weeklyClaims: rawGuild.weeklyClaims } : {}),
      }
    : undefined;
  const stateData = { ...parsed.data.state, ninjas };
  if (guild) {
    stateData.guild = guild;
  } else {
    delete stateData.guild;
  }
  return { ...parsed.data, state: stateData } as GameSave;
}
export function exportSaveJson(state: GameState, savedAt: number): string {
  const payload: GameSave = { version: 1, savedAt, state };
  return JSON.stringify(payload, null, 2);
}
export function importSaveJson(raw: string): GameSave | null {
  if (!raw || raw.length > 2_000_000) return null;
  try {
    return parseSave(JSON.parse(raw));
  } catch {
    return null;
  }
}
export function chooseSave(local: GameSave | null, cloud: GameSave | null): GameSave | null {
  if (!local) return cloud;
  if (!cloud) return local;
  return local.savedAt > cloud.savedAt ? local : cloud;
}
/** Guest progress belongs to the device, not to an existing account. */
export function chooseAccountSave(account: GameSave | null, guest: GameSave | null, cloud: GameSave | null): GameSave | null {
  return chooseSave(account, cloud) ?? guest;
}
export const saveKey = (userId: string | null) => `shinobi-progress-v1:${userId ?? 'guest'}`;