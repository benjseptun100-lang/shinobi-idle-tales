import { z } from 'zod';
import type { GameState } from './game';

const counter = z.number().finite().int().nonnegative();
const ninjaSchema = z.object({ id: counter, name: z.string(), role: z.string(), element: z.string(), rarity: z.string(), level: counter.min(1), power: counter, portrait: counter.max(3) });
const stateSchema = z.object({
  ninjas: z.array(ninjaSchema).min(4).max(10000), gold: counter, gems: counter,
  chakra: counter.default(0), stage: counter.min(1), health: z.number().finite().positive(), wins: counter,
  upgrades: counter, summons: counter, seconds: counter, idleGold: counter, idleChakra: counter,
  claimed: z.boolean(), missionClaimed: z.boolean(),
  profile: z.object({ codename: z.string().max(24), title: z.string().max(40), emblem: z.enum(['leaf', 'flame', 'moon']), accent: z.enum(['gold', 'cyan', 'green']) }).default({ codename: 'Shinobi', title: 'Genin prometteur', emblem: 'leaf', accent: 'gold' }),
  minigames: z.object({ reflexBest: counter, scrollScore: counter }).default({ reflexBest: 0, scrollScore: 0 }),
});
export type GameSave = { version: 1; savedAt: number; state: GameState };
const saveSchema = z.object({ version: z.literal(1), savedAt: counter, state: stateSchema });
export function parseSave(value: unknown): GameSave | null {
  const parsed = saveSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
export function chooseSave(local: GameSave | null, cloud: GameSave | null): GameSave | null {
  if (!local) return cloud;
  if (!cloud) return local;
  return local.savedAt > cloud.savedAt ? local : cloud;
}
export const saveKey = (userId: string | null) => `shinobi-progress-v1:${userId ?? 'guest'}`;