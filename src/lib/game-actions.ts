import { z } from 'zod';
import { buildDailyTower } from './shadow-tower';
import { CLAN_RELICS, PRESTIGE_MIN_STAGE, PRESTIGE_MIN_WINS, PRESTIGE_RESET_GOLD, computeProjectedSeals, getAvailableSeals, getRelicRank, getRelicUpgradeCost, isPrestigeEligible } from './prestige';
import { findStoryEnding } from './story-chronicles';
import { LOGIN_CALENDAR_REWARDS } from './login-calendar';
import { WEEKLY_RAID_CHESTS } from './weekly-raid';
import { FORGE_MAX_RANK, getCraftCost, getFuseCost } from './forge';
import { getMerchantOfferById } from './merchant';
import { computeSurvivalCashout } from './survival';
import { SEASON_PASS_TIERS } from './season-pass';
import { MASTERY_MAX_RANK, getMasteryUpgradeCost } from './elemental-mastery';
import { DOCTRINE_MAX_RANK, getDoctrineDef, getDoctrineUpgradeCost } from './village-doctrines';
import { SECRET_ACHIEVEMENTS } from './secret-achievements';
import { FIVE_SHADOW_BOSSES } from './five-shadows';
import { ARTIFACT_CODEX } from './artifact-codex';
import { ELIXIR_DEFS } from './alchemy';
import { getHerbDef } from './greenhouse';
import { getSeasonalDecorById } from './seasonal-shop';
import { findElementalReaction } from './elemental-reactions';
import { ACHIEVEMENTS, MULTI_SUMMON_COST, MULTI_SUMMON_COUNT, PITY_THRESHOLD, SKILLS, TRAIN_CHAKRA_COST, TRANSCENDENCE_MAX, TRANSCENDENCE_ROMAN, WEEKLY_RAID_MILESTONES, achievementProgress, challengeMet, challengeText, claimLoot, createGameState, effectiveTeamPower, enemyHealth, evolutionPath, getStageEnemyAffinity, getTranscendenceBonuses, guildBossPower, guildLevel, isoWeekKey, resolveAttack, ROGUES, SPIRITS, stageReward, summonFromPool, summonTenFromPool, totalUpgradeCost, transcendenceCost, upgradeNinja, CAMPAIGN, type GameState } from './game';
import { MAX_ACTIVE_EXPEDITIONS, computeExpeditionBonusPct, getDispatchedNinjaIds, getExpeditionMission } from './expeditions';
import { TALENT_RESET_GOLD_COST, canUnlockTalent, getNinjaTalentBonuses, getTalentRank, getTalentTreeForNinja } from './talents';
import { PVP_LEAGUES } from './pvp-arena';
import { claimDaily, claimNpcQuest, equipItem, getItem, idleTick, improveBuilding, playerLevel, resetDaily, rewardGame, startTraining, tradeNpc } from './rpg';

const empty = <T extends string>(type: T) => z.object({ type: z.literal(type) }).strict();
export const gameActionSchema = z.discriminatedUnion('type', [
  empty('sync'), empty('attack'), empty('ultimate'), empty('loot'), empty('daily'), empty('orb'), empty('guild-boss'), empty('guild-contribute'), empty('craft-rare-scroll'),
  z.object({ type: z.literal('guild-weekly-claim'), wins: z.number().int().positive() }).strict(),
  z.object({ type: z.literal('auto'), enabled: z.boolean(), speed: z.union([z.literal(1), z.literal(2), z.literal(3)]) }).strict(),
  z.object({ type: z.literal('summon'), pool: z.enum(['leaf', 'sand', 'shadow', 'legend']) }).strict(),
  z.object({ type: z.literal('summon-multi'), pool: z.enum(['leaf', 'sand', 'shadow', 'legend']) }).strict(),
  empty('optimize-team'),
  z.object({ type: z.literal('skill'), element: z.enum(['Feu', 'Foudre', 'Terre', 'Vent', 'Taijutsu']) }).strict(),
  z.object({ type: z.literal('evolve'), id: z.number().int().positive() }).strict(),
  z.object({ type: z.literal('transcend'), id: z.number().int().positive() }).strict(),
  z.object({ type: z.literal('train-ninja'), id: z.number().int().positive() }).strict(),
  z.object({ type: z.literal('use-item'), item: z.enum(['potion', 'scroll', 'rareScroll']) }).strict(),
  z.object({ type: z.literal('achievement'), id: z.string().max(24) }).strict(),
  z.object({ type: z.literal('campaign-node'), id: z.number().int().positive(), tacticalWin: z.boolean().optional() }).strict(),
  z.object({ type: z.literal('upgrade'), id: z.number().int().positive() }).strict(),
  z.object({ type: z.literal('upgrade-multi'), id: z.number().int().positive(), count: z.union([z.literal(1), z.literal(5), z.literal(10)]) }).strict(),
  z.object({ type: z.literal('apply-formation'), ids: z.array(z.number().int().positive()).length(4) }).strict(),
  z.object({ type: z.literal('weekly-raid-claim'), chestId: z.string().max(16) }).strict(),
  z.object({ type: z.literal('forge-fuse'), itemId: z.string().max(24), currentRank: z.number().int().min(0).max(FORGE_MAX_RANK - 1) }).strict(),
  z.object({ type: z.literal('forge-craft'), itemId: z.string().max(24) }).strict(),
  z.object({ type: z.literal('merchant-buy'), offerId: z.string().max(32) }).strict(),
  z.object({ type: z.literal('survival-claim'), waves: z.number().int().min(1).max(200) }).strict(),
  z.object({ type: z.literal('season-pass-claim'), tier: z.number().int().min(1).max(10) }).strict(),
  z.object({ type: z.literal('mastery-upgrade'), element: z.enum(['Feu', 'Foudre', 'Terre', 'Vent', 'Taijutsu']), currentRank: z.number().int().min(0).max(MASTERY_MAX_RANK - 1) }).strict(),
  z.object({ type: z.literal('doctrine-upgrade'), doctrineId: z.enum(['assault_training', 'crit_drill', 'merchant_routes', 'chakra_wells', 'iron_formation', 'scroll_archive']), currentRank: z.number().int().min(0).max(DOCTRINE_MAX_RANK - 1) }).strict(),
  z.object({ type: z.literal('secret-claim'), id: z.string().max(32), gems: z.number().int().min(1).max(200) }).strict(),
  z.object({ type: z.literal('bench-train-claim'), ninjaId: z.number().int().positive(), levels: z.number().int().min(1).max(20) }).strict(),
  z.object({ type: z.literal('five-shadows-claim'), bossId: z.enum(['enka', 'raigen', 'ganseki', 'shippu', 'kuroha']), tier: z.union([z.literal(1), z.literal(2), z.literal(3)]) }).strict(),
  z.object({ type: z.literal('artifact-claim'), id: z.enum(['crimson_bell', 'jade_abacus', 'storm_mirror', 'lotus_incense', 'iron_seal', 'golden_fan', 'shadow_compass', 'celestial_drum']) }).strict(),
  z.object({ type: z.literal('rhythm-seals-claim'), hits: z.number().int().min(1).max(8) }).strict(),
  z.object({ type: z.literal('alchemy-brew'), elixirId: z.enum(['fortune', 'thunder', 'spring']), useHerb: z.boolean().optional() }).strict(),
  z.object({ type: z.literal('greenhouse-harvest'), herbId: z.enum(['golden_lotus', 'storm_iris', 'spring_moss']), count: z.number().int().min(1).max(3) }).strict(),
  z.object({ type: z.literal('seasonal-buy'), decorId: z.enum(['default_leaf', 'sakura_banner', 'autumn_torii', 'moon_lanterns', 'winter_pine']) }).strict(),
  z.object({ type: z.literal('elemental-reaction'), first: z.enum(['Feu', 'Foudre', 'Terre', 'Vent', 'Taijutsu']), second: z.enum(['Feu', 'Foudre', 'Terre', 'Vent', 'Taijutsu']) }).strict(),
  empty('boss-counter'),
  z.object({ type: z.literal('recycle-item'), recipeId: z.enum(['potions-to-medal', 'scrolls-to-gems', 'rare-to-gems', 'medals-to-gems']) }).strict(),
  empty('golden-bonus'),
  empty('team-combo'),
  z.object({ type: z.literal('team'), id: z.number().int().positive(), slot: z.number().int().min(0).max(3).optional() }).strict(),
  z.object({ type: z.literal('training'), key: z.enum(['strength', 'agility', 'spirit']) }).strict(),
  z.object({ type: z.literal('building'), key: z.enum(['dojo', 'forge', 'tower', 'grenier', 'bibliotheque', 'sanctuaire']) }).strict(),
  z.object({ type: z.literal('equip'), id: z.string().max(24) }).strict(),
  z.object({ type: z.literal('npc-trade'), id: z.string().max(24), sell: z.boolean() }).strict(),
  z.object({ type: z.literal('quest'), id: z.enum(['iruka', 'tenten', 'lee', 'tsunade', 'kakashi']) }).strict(),
  z.object({ type: z.literal('profile'), profile: z.object({ codename: z.string().max(24), title: z.string().max(40).refine(value => ['Genin prometteur', 'Maître du chakra', 'Héros du village', 'Ombre légendaire'].includes(value)), emblem: z.enum(['leaf', 'flame', 'moon']), accent: z.enum(['gold', 'cyan', 'green']) }).partial().strict() }).strict(),
  empty('reflex-start'), empty('reflex-hit'), empty('seal'), empty('memory-start'), empty('aim-start'), empty('aim-shot'),
  z.object({ type: z.literal('shadow-clone-claim'), streak: z.number().int().min(1).max(3) }).strict(),
  z.object({ type: z.literal('kunai-reflex-claim'), ms: z.number().int().min(60).max(2000) }).strict(),
  z.object({ type: z.literal('memory-tap'), sign: z.number().int().min(0).max(3) }).strict(),
  z.object({ type: z.literal('hunt-spirit'), id: z.string().max(12) }).strict(),
  z.object({ type: z.literal('hunt-rogue'), id: z.string().max(12) }).strict(),
  z.object({ type: z.literal('expedition-start'), missionId: z.enum(['mist_trail', 'broken_seal', 'obsidian_archives', 'astral_sanctuary']), ninjaIds: z.array(z.number().int().positive()).min(1).max(2) }).strict(),
  z.object({ type: z.literal('expedition-claim'), id: z.string().max(48) }).strict(),
  z.object({ type: z.literal('expedition-recall'), id: z.string().max(48) }).strict(),
  z.object({
    type: z.literal('unlock-talent'),
    id: z.number().int().positive(),
    talentId: z.enum(['chakra_flow', 'chakra_surge', 'ninjutsu_focus', 'ninjutsu_mastery', 'seal_apex']),
  }).strict(),
  z.object({ type: z.literal('reset-talents'), id: z.number().int().positive() }).strict(),
  z.object({ type: z.literal('shadow-tower-claim'), floor: z.number().int().min(1).max(10), dayKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).strict(),
  z.object({ type: z.literal('story-claim'), chapterId: z.string().max(48), endingId: z.string().max(48) }).strict(),
  z.object({ type: z.literal('login-calendar-claim'), day: z.number().int().min(1).max(7), dayKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).strict(),
  z.object({ type: z.literal('buy-relic'), relicId: z.enum(['fortune', 'chrono', 'blade', 'lantern']) }).strict(),
  z.object({
    type: z.literal('pvp-arena-claim'),
    won: z.boolean(),
    streak: z.number().int().min(0).max(50),
    rivalPower: z.number().finite().nonnegative().max(1e9),
  }).strict(),
  z.object({
    type: z.literal('pvp-league-chest'),
    leagueId: z.enum(['genin', 'chunin', 'jonin', 'anbu', 'kage']),
  }).strict(),
  empty('prestige-ascend'),
]);
export type GameAction = z.infer<typeof gameActionSchema>;
export type ActionRuntime = {
  tickAt: number; battleAt: number; seenAt: number; attackAt: number; ultimateAt: number; orbReadyAt: number; skillAt: number;
  auto: boolean; speed: 1 | 2 | 3; requests: string[]; lastGestureAt: number;
  reflexAt: number | null; seal: number;
  memory: { sequence: number[]; round: number; cursor: number; readyAt: number } | null;
  aim: { startedAt: number; shotAt: number; hits: number; shots: number } | null;
};
export const createActionRuntime = (now: number): ActionRuntime => ({ tickAt: now, battleAt: now, seenAt: now, attackAt: -1000, ultimateAt: -8000, orbReadyAt: now + 20000, skillAt: -20000, auto: true, speed: 1, requests: [], lastGestureAt: 0, reflexAt: null, seal: 0, memory: null, aim: null });
export type MultiPullEntry = { portrait: number; isNew: boolean; isPity: boolean; newGrade?: number };
export type ActionResult = { state: GameState; runtime: ActionRuntime; message: string; serverNow: number; multiPulled?: MultiPullEntry[] };
// Only the server provides time, randomness, previous state and owned equipment.
// Guest callers use the same rules locally; their results are never imported.
export function executeGameAction(previous: GameState, previousRuntime: ActionRuntime, action: GameAction, now: number, random: () => number = Math.random, marketPower = 0): ActionResult {
  let state = resetDaily(previous, now);
  const runtime = structuredClone(previousRuntime);
  let message = '';
  let multiPulled: MultiPullEntry[] | undefined;
  const elapsed = Math.max(0, Math.floor((now - runtime.tickAt) / 1000));
  if (elapsed) { state = idleTick(state, elapsed); runtime.tickAt += elapsed * 1000; }
  // Auto combat is active-session only, not a client-supplied elapsed duration.
  const through = Math.min(now, runtime.seenAt + 5000);
  const interval = [800, 400, 250][runtime.speed - 1] ?? 800;
  if (runtime.auto) {
    const attacks = Math.max(0, Math.floor((through - runtime.battleAt) / interval));
    for (let i = 0; i < Math.min(attacks, 7); i++) state = resolveAttack(state, false, marketPower);
    runtime.battleAt += attacks * interval;
  }
  if (now - runtime.seenAt > 5000 || !runtime.auto) runtime.battleAt = now;
  runtime.seenAt = now;
  const before = state;
  switch (action.type) {
    case 'sync': break;
    case 'auto': runtime.auto = action.enabled; runtime.speed = action.speed; runtime.battleAt = now; break;
    case 'attack':
      if (now - runtime.attackAt < 300) { message = 'Attaque en recharge.'; break; }
      runtime.attackAt = now; state = resolveAttack(state, false, marketPower); break;
    case 'ultimate':
      if (now - runtime.ultimateAt < 8000) { message = 'Chakra en recharge.'; break; }
      runtime.ultimateAt = now; state = resolveAttack(state, true, marketPower); break;
    case 'loot': state = claimLoot(state); break;
    case 'daily': state = claimDaily(state); break;
    case 'summon': {
      const before = state;
      const pityBefore = state.pity ?? 0;
      state = summonFromPool(state, action.pool, random());
      if ((state.pity ?? 0) === 0 && pityBefore + 1 >= PITY_THRESHOLD) message = 'Pitié du destin · le ninja vedette vous rejoint !';
      else if (state.ninjas.length === before.ninjas.length && state.summons > before.summons) {
        const twin = state.ninjas.find(n => { const o = before.ninjas.find(b => b.id === n.id); return o ? (n.grade ?? 0) > (o.grade ?? 0) : false; });
        if (twin) message = `Éveil d’âme · ${twin.name} monte au palier d’éveil ${twin.grade ?? 1} !`;
      }
      break;
    }
    case 'summon-multi': {
      if (state.gems < MULTI_SUMMON_COST) {
        message = `Il faut ${MULTI_SUMMON_COST} gemmes pour un tirage ×${MULTI_SUMMON_COUNT}.`;
        break;
      }
      const rolls = Array.from({ length: MULTI_SUMMON_COUNT }, () => random());
      const res = summonTenFromPool(state, action.pool, rolls);
      state = res.state;
      multiPulled = res.pulled;
      const newCount = res.pulled.filter(p => p.isNew).length;
      const awakeCount = res.pulled.length - newCount;
      message = `Tirage ×${MULTI_SUMMON_COUNT} terminé · ${newCount} nouveau${newCount > 1 ? 'x' : ''}, ${awakeCount} éveil${awakeCount > 1 ? 's' : ''} !`;
      break;
    }
    case 'optimize-team': {
      const dispatched = getDispatchedNinjaIds(state);
      const beforePower = effectiveTeamPower(state, marketPower);
      const scoreNinja = (n: GameState['ninjas'][number]) => {
        const tBonus = getNinjaTalentBonuses(n);
        const trBonus = getTranscendenceBonuses(n);
        return Math.round(n.power * (1 + (tBonus.powerPct + trBonus.powerPct) / 100));
      };
      const available = state.ninjas
        .filter(n => !dispatched.has(n.id))
        .sort((a, b) => scoreNinja(b) - scoreNinja(a));
      const inExpedition = state.ninjas.filter(n => dispatched.has(n.id));
      if (available.length < 4) {
        message = 'Pas assez de shinobis disponibles hors expédition pour optimiser.';
        break;
      }
      const top4 = available.slice(0, 4);
      const rest = [...available.slice(4), ...inExpedition];
      state = { ...state, ninjas: [...top4, ...rest] };
      const afterPower = effectiveTeamPower(state, marketPower);
      const diff = afterPower - beforePower;
      message =
        diff > 0
          ? `Équipe optimisée · +${diff.toLocaleString('fr-FR')} puissance (${top4.map(n => n.name).join(', ')})`
          : `Votre équipe active est déjà optimale (${top4.map(n => n.name).join(', ')}) !`;
      break;
    }
    case 'upgrade': {
      const ninja = state.ninjas.find(n => n.id === action.id);
      if (!ninja) break;
      const result = upgradeNinja(ninja, state.gold);
      if (result.success) state = { ...state, gold: result.gold, ninjas: state.ninjas.map(n => n.id === action.id ? result.ninja : n), upgrades: state.upgrades + 1, rpg: { ...state.rpg, dailyUpgrades: state.rpg.dailyUpgrades + 1 } };
      break;
    }
    case 'upgrade-multi': {
      const ninja = state.ninjas.find(n => n.id === action.id);
      if (!ninja) break;
      const cost = totalUpgradeCost(ninja.level, action.count);
      if (state.gold < cost) {
        message = `Il faut ${cost.toLocaleString('fr-FR')} ryō pour +${action.count} niveaux.`;
        break;
      }
      const nextLevel = ninja.level + action.count;
      const nextPower = ninja.power + action.count * 100;
      state = {
        ...state,
        gold: state.gold - cost,
        upgrades: state.upgrades + action.count,
        ninjas: state.ninjas.map(n => n.id === action.id ? { ...n, level: nextLevel, power: nextPower } : n),
        rpg: { ...state.rpg, dailyUpgrades: state.rpg.dailyUpgrades + action.count },
      };
      message = `${ninja.name} gagne +${action.count} niveaux (Niv. ${nextLevel} · +${action.count * 100} puiss.) !`;
      break;
    }
    case 'apply-formation': {
      const dispatched = getDispatchedNinjaIds(state);
      const uniqueIds = Array.from(new Set(action.ids));
      if (uniqueIds.length !== 4) {
        message = 'Formation invalide : 4 shinobis distincts requis.';
        break;
      }
      const chosen = uniqueIds
        .map(id => state.ninjas.find(n => n.id === id))
        .filter((n): n is NonNullable<typeof n> => Boolean(n));
      if (chosen.length !== 4) {
        message = 'Un shinobi de cette formation n’est plus disponible.';
        break;
      }
      if (chosen.some(n => dispatched.has(n.id))) {
        message = 'Impossible : un shinobi de cette formation est en expédition.';
        break;
      }
      const chosenSet = new Set(uniqueIds);
      const rest = state.ninjas.filter(n => !chosenSet.has(n.id));
      state = { ...state, ninjas: [...chosen, ...rest] };
      message = `Formation chargée : ${chosen.map(n => n.name).join(', ')} !`;
      break;
    }
    case 'weekly-raid-claim': {
      const chest = WEEKLY_RAID_CHESTS.find(c => c.id === action.chestId);
      if (!chest) { message = 'Coffre de raid introuvable.'; break; }
      const nextItems = { ...state.items };
      if (chest.medals > 0) nextItems.medal = (nextItems.medal ?? 0) + chest.medals;
      if (chest.scrolls > 0) nextItems.scroll = (nextItems.scroll ?? 0) + chest.scrolls;
      if (chest.rareScrolls > 0) nextItems.rareScroll = (nextItems.rareScroll ?? 0) + chest.rareScrolls;
      state = {
        ...state,
        gold: state.gold + chest.gold,
        gems: state.gems + chest.gems,
        chakra: state.chakra + chest.chakra,
        items: nextItems,
      };
      message = `${chest.label} ouvert · +${chest.gems} gemmes, +${chest.gold.toLocaleString('fr-FR')} ryō${chest.rareScrolls ? ', +1 parchemin rare' : ''} !`;
      break;
    }
    case 'forge-fuse': {
      const item = getItem(action.itemId);
      if (!item) { message = 'Pièce d’équipement introuvable.'; break; }
      const count = state.rpg.inventory.filter(id => id === action.itemId).length;
      if (count < 2) { message = `Il faut 2 exemplaires de ${item.name} pour fusionner.`; break; }
      const forgeLevel = state.rpg.buildings.forge ?? 1;
      const cost = getFuseCost(action.itemId, action.currentRank, forgeLevel);
      if (state.gold < cost.gold || state.chakra < cost.chakra) {
        message = `Il faut ${cost.gold.toLocaleString('fr-FR')} ryō et ${cost.chakra} chakra pour fusionner.`;
        break;
      }
      const nextInventory = [...state.rpg.inventory];
      const idx = nextInventory.indexOf(action.itemId);
      if (idx >= 0) nextInventory.splice(idx, 1);
      state = {
        ...state,
        gold: state.gold - cost.gold,
        chakra: state.chakra - cost.chakra,
        rpg: { ...state.rpg, inventory: nextInventory, xp: state.rpg.xp + 35 },
      };
      message = `${item.name} fusionné au rang +${action.currentRank + 1} !`;
      break;
    }
    case 'forge-craft': {
      const item = getItem(action.itemId);
      if (!item) { message = 'Plan de forge introuvable.'; break; }
      if (playerLevel(state.rpg.xp) < item.level) {
        message = `Niveau ${item.level} requis pour forger ${item.name}.`;
        break;
      }
      const forgeLevel = state.rpg.buildings.forge ?? 1;
      const cost = getCraftCost(action.itemId, forgeLevel);
      if (state.gold < cost.gold || state.chakra < cost.chakra) {
        message = `Il faut ${cost.gold.toLocaleString('fr-FR')} ryō et ${cost.chakra} chakra.`;
        break;
      }
      state = {
        ...state,
        gold: state.gold - cost.gold,
        chakra: state.chakra - cost.chakra,
        rpg: { ...state.rpg, inventory: [...state.rpg.inventory, item.id], xp: state.rpg.xp + 25 },
      };
      message = `${item.name} forgé avec succès !`;
      break;
    }
    case 'merchant-buy': {
      const offer = getMerchantOfferById(action.offerId);
      if (!offer) { message = 'Offre du marchand introuvable.'; break; }
      if (offer.currency === 'gold' && state.gold < offer.price) {
        message = `Il faut ${offer.price.toLocaleString('fr-FR')} ryō pour cette offre.`;
        break;
      }
      if (offer.currency === 'gems' && state.gems < offer.price) {
        message = `Il faut ${offer.price.toLocaleString('fr-FR')} gemmes pour cette offre.`;
        break;
      }
      const nextItems = { ...state.items };
      if (offer.reward.items?.potion) nextItems.potion = (nextItems.potion ?? 0) + offer.reward.items.potion;
      if (offer.reward.items?.scroll) nextItems.scroll = (nextItems.scroll ?? 0) + offer.reward.items.scroll;
      if (offer.reward.items?.rareScroll) nextItems.rareScroll = (nextItems.rareScroll ?? 0) + offer.reward.items.rareScroll;
      if (offer.reward.items?.medal) nextItems.medal = (nextItems.medal ?? 0) + offer.reward.items.medal;
      const nextInventory = offer.reward.gearId
        ? [...state.rpg.inventory, offer.reward.gearId]
        : state.rpg.inventory;
      state = {
        ...state,
        gold: state.gold - (offer.currency === 'gold' ? offer.price : 0) + (offer.reward.gold ?? 0),
        gems: state.gems - (offer.currency === 'gems' ? offer.price : 0) + (offer.reward.gems ?? 0),
        chakra: state.chakra + (offer.reward.chakra ?? 0),
        items: nextItems,
        rpg: { ...state.rpg, inventory: nextInventory },
      };
      message = `${offer.title} acquis auprès du marchand itinérant !`;
      break;
    }
    case 'survival-claim': {
      const reward = computeSurvivalCashout(action.waves);
      if (reward.waves < 1) { message = 'Aucune vague à encaisser.'; break; }
      const nextItems = { ...state.items };
      if (reward.medals > 0) nextItems.medal = (nextItems.medal ?? 0) + reward.medals;
      state = {
        ...state,
        gold: state.gold + reward.gold,
        gems: state.gems + reward.gems,
        chakra: state.chakra + reward.chakra,
        items: nextItems,
        rpg: { ...state.rpg, xp: state.rpg.xp + reward.waves * 18 },
      };
      message = `Survie (${reward.waves} vague${reward.waves > 1 ? 's' : ''} · ×${reward.multiplier.toFixed(2)}) : +${reward.gold.toLocaleString('fr-FR')} ryō, +${reward.gems} gemmes !`;
      break;
    }
    case 'season-pass-claim': {
      const def = SEASON_PASS_TIERS.find((t) => t.tier === action.tier);
      if (!def) { message = 'Palier de saison introuvable.'; break; }
      const nextItems = { ...state.items };
      if (def.medals > 0) nextItems.medal = (nextItems.medal ?? 0) + def.medals;
      if (def.scrolls > 0) nextItems.scroll = (nextItems.scroll ?? 0) + def.scrolls;
      if (def.rareScrolls > 0) nextItems.rareScroll = (nextItems.rareScroll ?? 0) + def.rareScrolls;
      state = {
        ...state,
        gold: state.gold + def.gold,
        gems: state.gems + def.gems,
        chakra: state.chakra + def.chakra,
        items: nextItems,
      };
      message = `Palier ${def.tier} (${def.label}) réclamé · +${def.gems} gemmes${def.rareScrolls ? ', +1 parchemin rare' : ''} !`;
      break;
    }
    case 'mastery-upgrade': {
      const cost = getMasteryUpgradeCost(action.currentRank);
      if (state.chakra < cost.chakra || state.gold < cost.gold) {
        message = `Il faut ${cost.chakra} chakra et ${cost.gold.toLocaleString('fr-FR')} ryō.`;
        break;
      }
      state = {
        ...state,
        chakra: state.chakra - cost.chakra,
        gold: state.gold - cost.gold,
        rpg: { ...state.rpg, xp: state.rpg.xp + 30 },
      };
      message = `Maîtrise ${action.element} élevée au rang ${action.currentRank + 1}/${MASTERY_MAX_RANK} !`;
      break;
    }
    case 'doctrine-upgrade': {
      const def = getDoctrineDef(action.doctrineId);
      if (!def) { message = 'Doctrine introuvable.'; break; }
      const cost = getDoctrineUpgradeCost(action.doctrineId, action.currentRank);
      if (state.gold < cost.gold || state.chakra < cost.chakra) {
        message = `Il faut ${cost.gold.toLocaleString('fr-FR')} ryō et ${cost.chakra} chakra.`;
        break;
      }
      state = {
        ...state,
        gold: state.gold - cost.gold,
        chakra: state.chakra - cost.chakra,
        rpg: { ...state.rpg, xp: state.rpg.xp + 25 },
      };
      message = `Doctrine « ${def.name} » élevée au rang ${action.currentRank + 1}/${DOCTRINE_MAX_RANK} !`;
      break;
    }
    case 'secret-claim': {
      const def = SECRET_ACHIEVEMENTS.find((a) => a.id === action.id);
      if (!def) { message = 'Succès secret introuvable.'; break; }
      state = { ...state, gems: state.gems + def.gems };
      message = `Succès secret « ${def.title} » révélé · +${def.gems} gemmes !`;
      break;
    }
    case 'bench-train-claim': {
      const ninja = state.ninjas.find((n) => n.id === action.ninjaId);
      if (!ninja) { message = 'Shinobi introuvable.'; break; }
      const gained = Math.min(20, Math.max(1, action.levels));
      const nextLevel = ninja.level + gained;
      const nextPower = ninja.power + gained * 100;
      state = {
        ...state,
        ninjas: state.ninjas.map((n) =>
          n.id === action.ninjaId ? { ...n, level: nextLevel, power: nextPower } : n
        ),
        rpg: { ...state.rpg, xp: state.rpg.xp + gained * 15 },
      };
      message = `${ninja.name} progresse au campement · +${gained} niv. (Niv. ${nextLevel}) !`;
      break;
    }
    case 'five-shadows-claim': {
      const boss = FIVE_SHADOW_BOSSES.find((b) => b.id === action.bossId);
      const tier = boss?.tiers.find((t) => t.tier === action.tier);
      if (!boss || !tier) { message = 'Ombre introuvable.'; break; }
      const nextItems = { ...state.items };
      if (tier.medals > 0) nextItems.medal = (nextItems.medal ?? 0) + tier.medals;
      state = {
        ...state,
        gold: state.gold + tier.gold,
        gems: state.gems + tier.gems,
        chakra: state.chakra + tier.chakra,
        items: nextItems,
        rpg: { ...state.rpg, xp: state.rpg.xp + 60 * tier.tier },
      };
      message = `${boss.kanji} ${boss.name} (${tier.label}) vaincu · +${tier.gems} gemmes, +${tier.gold.toLocaleString('fr-FR')} ryō !`;
      break;
    }
    case 'artifact-claim': {
      const art = ARTIFACT_CODEX.find((a) => a.id === action.id);
      if (!art) { message = 'Artefact introuvable.'; break; }
      state = { ...state, gems: state.gems + art.gemsReward };
      message = `Artefact « ${art.name} » activé · ${art.effectLabel} (+${art.gemsReward} gemmes) !`;
      break;
    }
    case 'rhythm-seals-claim': {
      const safeHits = Math.max(1, Math.min(8, action.hits));
      const chakraGain = safeHits * 22;
      const goldGain = safeHits * 110;
      state = {
        ...state,
        chakra: state.chakra + chakraGain,
        gold: state.gold + goldGain,
        rpg: {
          ...state.rpg,
          xp: state.rpg.xp + safeHits * 8,
          gamesWon: state.rpg.gamesWon + (safeHits >= 4 ? 1 : 0),
        },
        minigames: {
          ...state.minigames,
          scrollScore: state.minigames.scrollScore + (safeHits >= 4 ? 1 : 0),
        },
      };
      message = `Sceaux en cadence (${safeHits}/8) · +${chakraGain} chakra et +${goldGain} ryō !`;
      break;
    }
    case 'alchemy-brew': {
      const def = ELIXIR_DEFS.find((e) => e.id === action.elixirId);
      if (!def) { message = 'Élixir introuvable.'; break; }
      const goldCost = action.useHerb ? Math.round(def.goldCost * 0.5) : def.goldCost;
      const chakraCost = action.useHerb ? Math.round(def.chakraCost * 0.5) : def.chakraCost;
      if (state.gold < goldCost || state.chakra < chakraCost) {
        message = `Requis : ${goldCost.toLocaleString('fr-FR')} ryō et ${chakraCost} chakra.`;
        break;
      }
      state = {
        ...state,
        gold: state.gold - goldCost,
        chakra: state.chakra - chakraCost,
        rpg: { ...state.rpg, xp: state.rpg.xp + 20 },
      };
      message = `${def.kanji} ${def.name} activé${action.useHerb ? ' (−50 % grâce à la serre)' : ''} · ${def.shortEffect} !`;
      break;
    }
    case 'greenhouse-harvest': {
      const herb = getHerbDef(action.herbId);
      const qty = Math.max(1, Math.min(3, action.count));
      const chakraGain = (herb?.chakraReward ?? 20) * qty;
      const xpGain = (herb?.xpReward ?? 20) * qty;
      state = {
        ...state,
        chakra: state.chakra + chakraGain,
        rpg: { ...state.rpg, xp: state.rpg.xp + xpGain },
      };
      message = qty > 1
        ? `Serre récoltée (${qty} plantes) · +${chakraGain} chakra et +${xpGain} XP !`
        : `${herb?.kanji ?? '蓮'} ${herb?.name ?? 'Plante'} récolté · +${chakraGain} chakra et −50 % sur ${herb?.elixirLabel ?? 'l’élixir'} !`;
      break;
    }
    case 'seasonal-buy': {
      const decor = getSeasonalDecorById(action.decorId);
      if (decor.price > 0) {
        if (decor.currency === 'gold' && state.gold < decor.price) {
          message = `Requis : ${decor.price.toLocaleString('fr-FR')} ryō.`;
          break;
        }
        if (decor.currency === 'gems' && state.gems < decor.price) {
          message = `Requis : ${decor.price.toLocaleString('fr-FR')} gemmes.`;
          break;
        }
      }
      state = {
        ...state,
        gold: state.gold - (decor.currency === 'gold' ? decor.price : 0),
        gems: state.gems - (decor.currency === 'gems' ? decor.price : 0),
        rpg: { ...state.rpg, xp: state.rpg.xp + 25 },
      };
      message = `${decor.kanji} ${decor.name} débloqué et équipé !`;
      break;
    }
    case 'elemental-reaction': {
      const rx = findElementalReaction(action.first, action.second);
      if (!rx) break;
      state = resolveAttack(state, false, marketPower, rx.mult);
      state = {
        ...state,
        chakra: state.chakra + rx.bonusChakra,
        rpg: { ...state.rpg, xp: state.rpg.xp + 25 },
      };
      message = `Réaction ${rx.kanji} ${rx.name} · ${rx.shortEffect} !`;
      break;
    }
    case 'boss-counter': {
      state = resolveAttack(state, false, marketPower, 2.6);
      state = {
        ...state,
        chakra: state.chakra + 25,
        rpg: { ...state.rpg, xp: state.rpg.xp + 30 },
      };
      message = 'Esquive parfaite · Contre-attaque ×2,6 et +25 chakra !';
      break;
    }
    case 'recycle-item': {
      const table = {
        'potions-to-medal': { item: 'potion' as const, qty: 3, gems: 0, medals: 1, label: '+1 médaille d’éveil' },
        'scrolls-to-gems': { item: 'scroll' as const, qty: 3, gems: 25, medals: 0, label: '+25 gemmes' },
        'rare-to-gems': { item: 'rareScroll' as const, qty: 1, gems: 60, medals: 2, label: '+60 gemmes et +2 médailles' },
        'medals-to-gems': { item: 'medal' as const, qty: 5, gems: 40, medals: 0, label: '+40 gemmes' },
      } as const;
      const r = table[action.recipeId];
      const owned = state.items?.[r.item] ?? 0;
      if (owned < r.qty) {
        message = `Stock insuffisant (${owned}/${r.qty}).`;
        break;
      }
      const nextItems = { ...state.items, [r.item]: owned - r.qty };
      if (r.medals > 0) nextItems.medal = (nextItems.medal ?? 0) + r.medals;
      state = {
        ...state,
        gems: state.gems + r.gems,
        items: nextItems,
      };
      message = `Recyclage réussi · ${r.label} !`;
      break;
    }
    case 'golden-bonus': {
      const bonusGold = stageReward(state.stage) * 5;
      state = {
        ...state,
        gold: state.gold + bonusGold,
        gems: state.gems + 15,
        rpg: { ...state.rpg, xp: state.rpg.xp + 50 },
      };
      message = `Shinobi Doré vaincu · +${bonusGold.toLocaleString('fr-FR')} ryō et +15 gemmes !`;
      break;
    }
    case 'team-combo': {
      const bonusGold = stageReward(state.stage) * 2;
      state = resolveAttack(state, true, marketPower, 3.8);
      state = {
        ...state,
        gold: state.gold + bonusGold,
        rpg: { ...state.rpg, xp: state.rpg.xp + 45 },
      };
      message = `Frappe Ultime d’Équipe · assaut combiné (+${bonusGold.toLocaleString('fr-FR')} ryō bonus) !`;
      break;
    }
    case 'unlock-talent': {
      const ninja = state.ninjas.find(n => n.id === action.id);
      if (!ninja) break;
      const check = canUnlockTalent(ninja, action.talentId);
      if (!check.ok) {
        message = check.reason ?? 'Impossible de débloquer ce talent.';
        break;
      }
      const nextRank = getTalentRank(ninja, action.talentId) + 1;
      const nextTalents = { ...(ninja.talents ?? {}), [action.talentId]: nextRank };
      const node = getTalentTreeForNinja(ninja).find(t => t.id === action.talentId);
      state = {
        ...state,
        ninjas: state.ninjas.map(n => (n.id === action.id ? { ...n, talents: nextTalents } : n)),
      };
      message = `${ninja.name} maîtrise ${node?.name ?? 'ce talent'} (rang ${nextRank}) !`;
      break;
    }
    case 'reset-talents': {
      const ninja = state.ninjas.find(n => n.id === action.id);
      if (!ninja) break;
      if (!ninja.talents || Object.keys(ninja.talents).length === 0) {
        message = 'Aucun talent à réinitialiser.';
        break;
      }
      if (state.gold < TALENT_RESET_GOLD_COST) {
        message = `Il faut ${TALENT_RESET_GOLD_COST} ryō pour réinitialiser les talents.`;
        break;
      }
      state = {
        ...state,
        gold: state.gold - TALENT_RESET_GOLD_COST,
        ninjas: state.ninjas.map(n => {
          if (n.id !== action.id) return n;
          const { talents: _removed, ...rest } = n;
          return rest;
        }),
      };
      message = `Talents de ${ninja.name} réinitialisés. Tous vos points sont disponibles.`;
      break;
    }
    case 'team': {
      const index = state.ninjas.findIndex(n => n.id === action.id);
      const slot = Math.max(0, Math.min(3, action.slot ?? 0));
      const current = state.ninjas[slot]; const selected = state.ninjas[index];
      if (index === -1 || !current || !selected || index === slot) break;
      const dispatched = getDispatchedNinjaIds(state);
      if (dispatched.has(selected.id)) {
        message = `${selected.name} est actuellement en expédition. Rappelez-le d’abord.`;
        break;
      }
      const ninjas = [...state.ninjas]; ninjas[slot] = selected; ninjas[index] = current; state = { ...state, ninjas }; break;
    }
    case 'training': state = startTraining(state, action.key); break;
    case 'building': state = improveBuilding(state, action.key); break;
    case 'equip': state = equipItem(state, action.id); break;
    case 'npc-trade': state = tradeNpc(state, action.id, action.sell); break;
    case 'quest': state = claimNpcQuest(state, action.id); break;
    case 'profile': state = { ...state, profile: { ...state.profile, ...action.profile } }; break;
    case 'reflex-start':
      if (runtime.reflexAt === null) runtime.reflexAt = now + 900 + Math.floor(random() * 1700);
      break;
    case 'reflex-hit': {
      const start = runtime.reflexAt; runtime.reflexAt = null;
      if (start === null || now < start || now - start > 10000) { message = 'Trop tôt ou trop tard !'; break; }
      const score = Math.max(1, now - start);
      state = { ...state, gems: state.gems + 15, minigames: { ...state.minigames, reflexBest: state.minigames.reflexBest ? Math.min(state.minigames.reflexBest, score) : score } };
      message = `${score} ms · +15 gemmes !`; break;
    }
    case 'seal':
      if (now - runtime.lastGestureAt < 100) break;
      runtime.lastGestureAt = now; runtime.seal++;
      if (runtime.seal === 8) { runtime.seal = 0; state = { ...state, chakra: state.chakra + 80, minigames: { ...state.minigames, scrollScore: state.minigames.scrollScore + 1 } }; message = 'Parchemin scellé · +80 chakra !'; }
      break;
    case 'memory-start': {
      if (runtime.memory) break;
      const sequence = Array.from({ length: 3 }, () => Math.floor(random() * 4));
      runtime.memory = { sequence, round: 1, cursor: 0, readyAt: now + 2450 }; break;
    }
    case 'memory-tap': {
      const memory = runtime.memory;
      if (!memory || now < memory.readyAt || now - runtime.lastGestureAt < 100) break;
      runtime.lastGestureAt = now;
      if (memory.sequence[memory.cursor] !== action.sign) { runtime.memory = null; message = 'Sceau brisé.'; break; }
      memory.cursor++;
      if (memory.cursor < memory.sequence.length) break;
      if (memory.round === 3) { state = rewardGame(state, 120, 60); runtime.memory = null; message = 'Mémoire parfaite · +120 ryō et +60 XP !'; }
      else { memory.round++; memory.sequence.push(Math.floor(random() * 4)); memory.cursor = 0; memory.readyAt = now + memory.sequence.length * 750 + 200; }
      break;
    }
    case 'aim-start': if (!runtime.aim) runtime.aim = { startedAt: now, shotAt: now - 100, hits: 0, shots: 0 }; break;
    case 'aim-shot': {
      const aim = runtime.aim;
      if (!aim || now - aim.shotAt < 100) break;
      aim.shotAt = now;
      const position = (Math.floor((now - aim.startedAt) / 30) * 2) % 101;
      const success = position >= 40 && position <= 60;
      aim.hits += success ? 1 : 0; aim.shots++;
      message = success ? 'Dans le mille !' : 'À côté…';
      if (aim.shots === 5) { if (aim.hits >= 3) state = rewardGame(state, 100, 50); message = `${aim.hits}/5 cibles${aim.hits >= 3 ? ' · +100 ryō et +50 XP !' : '.'}`; runtime.aim = null; }
      break;
    }
    case 'shadow-clone-claim': {
      if (now - runtime.lastGestureAt < 500) break;
      runtime.lastGestureAt = now;
      const gold = 90 + action.streak * 35;
      const xp = 45 + action.streak * 20;
      state = rewardGame(state, gold, xp);
      message = `Clones percés (${action.streak}/3) · +${gold} ryō et +${xp} XP !`;
      break;
    }
    case 'kunai-reflex-claim': {
      if (now - runtime.lastGestureAt < 500) break;
      runtime.lastGestureAt = now;
      const bonus = action.ms <= 280 ? 80 : action.ms <= 450 ? 45 : 20;
      const gold = 90 + bonus;
      const xp = 45 + Math.round(bonus / 2);
      const best = state.minigames.reflexBest ? Math.min(state.minigames.reflexBest, action.ms) : action.ms;
      state = rewardGame({ ...state, minigames: { ...state.minigames, reflexBest: best } }, gold, xp);
      message = `Frappe en ${action.ms} ms · +${gold} ryō et +${xp} XP !`;
      break;
    }
    case 'skill': {
      const def = SKILLS[action.element];
      if (!def) break;
      if (!state.ninjas.slice(0, 4).some(n => n.element === action.element && n.level >= def.minLevel)) { message = 'Aucun shinobi ne maîtrise ce jutsu.'; break; }
      if (now - runtime.skillAt < def.cd) { message = 'Jutsu en recharge.'; break; }
      if (state.chakra < def.cost) { message = 'Chakra insuffisant.'; break; }
      runtime.skillAt = now;
      const jutsuBonusPct = state.ninjas
        .slice(0, 4)
        .reduce(
          (sum, n) =>
            sum +
            getTalentRank(n, 'chakra_surge') * 5,
          0
        );
      const affinity = getStageEnemyAffinity(state.stage);
      const isWeaknessHit = affinity.weakness === action.element;
      state = resolveAttack(
        { ...state, chakra: state.chakra - def.cost },
        false,
        marketPower,
        def.mult *
          (isWeaknessHit ? 1.25 : 1) *
          (state.hunts?.rogues.includes('genno') ? 1.2 : 1) *
          (1 + jutsuBonusPct / 100)
      );
      message = isWeaknessHit
        ? `${def.kanji} ${def.name} · Faiblesse exploitée (+25 %) !`
        : `${def.kanji} ${def.name} !`;
      break;
    }
    case 'evolve': {
      const ninja = state.ninjas.find(n => n.id === action.id);
      const path = ninja ? evolutionPath(ninja) : null;
      if (!ninja || !path) { message = 'Éveil impossible pour ce shinobi.'; break; }
      const medals = state.items?.medal ?? 0;
      const grade = ninja.grade ?? 0;
      if (ninja.level < path.level) { message = `Niveau ${path.level} requis pour l’éveil.`; break; }
      if (grade >= path.medals) {
        state = { ...state, ninjas: state.ninjas.map(n => n.id === action.id ? { ...n, rarity: path.rarity, grade: grade - path.medals, power: Math.round(n.power * 1.5) } : n) };
        message = `${ninja.name} s’éveille en ${path.rarity} par la voie des âmes !`;
        break;
      }
      if (medals < path.medals) { message = 'Médailles ou paliers d’éveil insuffisants.'; break; }
      state = { ...state, items: { ...state.items, medal: medals - path.medals }, ninjas: state.ninjas.map(n => n.id === action.id ? { ...n, rarity: path.rarity, grade: (n.grade ?? 0) + 1, power: Math.round(n.power * 1.5) } : n) };
      message = `${ninja.name} s’éveille en ${path.rarity} !`;
      break;
    }
    case 'transcend': {
      const ninja = state.ninjas.find(n => n.id === action.id);
      if (!ninja || ninja.rarity !== 'UR') {
        message = 'Seuls les shinobis UR peuvent atteindre la Transcendance.';
        break;
      }
      const rank = ninja.transcendence ?? 0;
      if (rank >= TRANSCENDENCE_MAX) {
        message = `${ninja.name} a déjà atteint la Transcendance maximale (${TRANSCENDENCE_ROMAN[TRANSCENDENCE_MAX - 1]}).`;
        break;
      }
      const cost = transcendenceCost(rank);
      if (state.gold < cost.gold) {
        message = `Il faut ${cost.gold.toLocaleString('fr-FR')} ryō pour cette Transcendance.`;
        break;
      }
      const grades = ninja.grade ?? 0;
      const medals = state.items?.medal ?? 0;
      const nextRank = rank + 1;
      const crest = TRANSCENDENCE_ROMAN[nextRank - 1] ?? String(nextRank);
      if (grades >= cost.grades) {
        state = {
          ...state,
          gold: state.gold - cost.gold,
          ninjas: state.ninjas.map(n =>
            n.id === action.id ? { ...n, grade: grades - cost.grades, transcendence: nextRank } : n
          ),
        };
        message = `${ninja.name} s’élève en Transcendance ${crest} grâce aux doublons (+${nextRank * 18} % puiss., +${nextRank * 6} % ultime) !`;
        break;
      }
      if (medals >= cost.medals) {
        state = {
          ...state,
          gold: state.gold - cost.gold,
          items: { ...state.items, medal: medals - cost.medals },
          ninjas: state.ninjas.map(n =>
            n.id === action.id ? { ...n, transcendence: nextRank } : n
          ),
        };
        message = `${ninja.name} s’élève en Transcendance ${crest} (+${nextRank * 18} % puiss., +${nextRank * 6} % ultime) !`;
        break;
      }
      message = `Requis : ${cost.grades} paliers d’éveil (doublons) ou ${cost.medals} médailles.`;
      break;
    }
    case 'achievement': {
      const a = ACHIEVEMENTS.find(x => x.id === action.id);
      if (!a) break;
      if (state.achievements?.includes(a.id)) { message = 'Exploit déjà réclamé.'; break; }
      if (achievementProgress(state, a) < a.target) { message = 'Objectif pas encore atteint.'; break; }
      state = { ...state, gems: state.gems + a.gems, achievements: [...(state.achievements ?? []), a.id] };
      message = `${a.name} · +${a.gems} gemmes !`;
      break;
    }
    case 'use-item': {
      const owned = state.items?.[action.item] ?? 0;
      if (owned < 1) { message = 'Objet indisponible.'; break; }
      const items = { ...state.items, [action.item]: owned - 1 };
      if (action.item === 'potion') {
        state = { ...state, items, chakra: state.chakra + 100 };
        message = 'Potion de chakra · +100 chakra !';
      } else if (action.item === 'rareScroll') {
        state = {
          ...state,
          items: { ...items, medal: (items.medal ?? 0) + 1 },
          chakra: state.chakra + 120,
          rpg: { ...state.rpg, xp: state.rpg.xp + 750 },
        };
        message = 'Parchemin rare · +750 XP, +120 chakra et +1 médaille d’éveil !';
      } else {
        state = { ...state, items, rpg: { ...state.rpg, xp: state.rpg.xp + 250 } };
        message = `Parchemin de sagesse · +250 XP !`;
      }
      break;
    }
    case 'craft-rare-scroll': {
      const scrolls = state.items?.scroll ?? 0;
      if (scrolls < 3 || state.chakra < 150) {
        message = 'Alchimie impossible : 3 parchemins de sagesse et 150 chakra requis.';
        break;
      }
      state = {
        ...state,
        chakra: state.chakra - 150,
        items: {
          ...state.items,
          scroll: scrolls - 3,
          rareScroll: (state.items?.rareScroll ?? 0) + 1,
        },
      };
      message = 'Parchemin rare forgé ! (3 parchemins de sagesse + 150 chakra)';
      break;
    }
    case 'shadow-tower-claim': {
      const floor = buildDailyTower(action.dayKey).find(f => f.floor === action.floor);
      if (!floor) { message = 'Étage introuvable.'; break; }
      const nextItems = { ...state.items };
      if (floor.scroll > 0) nextItems.scroll = (nextItems.scroll ?? 0) + floor.scroll;
      if (floor.rareScroll > 0) nextItems.rareScroll = (nextItems.rareScroll ?? 0) + floor.rareScroll;
      state = {
        ...state,
        gold: state.gold + floor.gold,
        chakra: state.chakra + floor.chakra,
        gems: state.gems + floor.gems,
        items: nextItems,
        rpg: { ...state.rpg, xp: state.rpg.xp + floor.xp },
      };
      message = `Tour des Ombres · Étage ${floor.floor} vaincu (+${floor.gold} ryō, +${floor.chakra} chakra${floor.rareScroll > 0 ? ', +1 parchemin rare' : ''}) !`;
      break;
    }
    case 'story-claim': {
      const found = findStoryEnding(action.chapterId, action.endingId);
      if (!found) { message = 'Fin de chronique introuvable.'; break; }
      const r = found.reward;
      const nextItems = { ...state.items };
      if (r.scroll) nextItems.scroll = (nextItems.scroll ?? 0) + r.scroll;
      if (r.rareScroll) nextItems.rareScroll = (nextItems.rareScroll ?? 0) + r.rareScroll;
      state = {
        ...state,
        gold: state.gold + r.gold,
        chakra: state.chakra + r.chakra,
        gems: state.gems + r.gems,
        items: nextItems,
        rpg: { ...state.rpg, xp: state.rpg.xp + r.xp },
      };
      message = `Chronique « ${found.title} » · +${r.gold} ryō, +${r.gems} gemmes${r.rareScroll ? ', +1 parchemin rare' : r.scroll ? `, +${r.scroll} parchemin` : ''} !`;
      break;
    }
    case 'login-calendar-claim': {
      const reward = LOGIN_CALENDAR_REWARDS.find(r => r.day === action.day);
      if (!reward) { message = 'Récompense introuvable.'; break; }
      const nextItems = { ...state.items };
      if (reward.medals > 0) nextItems.medal = (nextItems.medal ?? 0) + reward.medals;
      if (reward.scrolls > 0) nextItems.scroll = (nextItems.scroll ?? 0) + reward.scrolls;
      if (reward.potions > 0) nextItems.potion = (nextItems.potion ?? 0) + reward.potions;
      if (reward.rareScrolls > 0) nextItems.rareScroll = (nextItems.rareScroll ?? 0) + reward.rareScrolls;
      state = {
        ...state,
        gold: state.gold + reward.gold,
        gems: state.gems + reward.gems,
        chakra: state.chakra + reward.chakra,
        items: nextItems,
      };
      message = reward.isGrandChest
        ? `Coffre du Kage ouvert · +${reward.gems} gemmes, +1 parchemin rare et +${reward.medals} médailles !`
        : `Calendrier Jour ${reward.day}/7 · ${reward.title} récupéré !`;
      break;
    }
    case 'buy-relic': {
      const def = CLAN_RELICS.find(r => r.id === action.relicId);
      if (!def) break;
      const curRank = getRelicRank(state, action.relicId);
      if (curRank >= def.maxRank) {
        message = `${def.name} est déjà au rang maximal (${def.maxRank}).`;
        break;
      }
      const cost = getRelicUpgradeCost(def, curRank);
      const avail = getAvailableSeals(state);
      if (avail < cost) {
        message = `Il faut ${cost} sceau${cost > 1 ? 'x' : ''} disponible${cost > 1 ? 's' : ''} (${avail} dispo.).`;
        break;
      }
      const prevPrestige = state.prestige ?? { seals: 0, ascensions: 0 };
      const nextRelics = { ...(prevPrestige.relics ?? {}), [action.relicId]: curRank + 1 };
      state = {
        ...state,
        prestige: {
          ...prevPrestige,
          spentSeals: (prevPrestige.spentSeals ?? 0) + cost,
          relics: nextRelics,
        },
      };
      message = `${def.kanji} ${def.name} · Rang ${curRank + 1}/${def.maxRank} (${def.effectLabel(curRank + 1)}) !`;
      break;
    }
    case 'prestige-ascend': {
      if (!isPrestigeEligible(state)) {
        message = `Atteignez l’étape ${PRESTIGE_MIN_STAGE} ou ${PRESTIGE_MIN_WINS} victoires pour sceller le clan.`;
        break;
      }
      const gainedSeals = computeProjectedSeals(state);
      const prevPrestige = state.prestige ?? { seals: 0, ascensions: 0 };
      const nextSeals = prevPrestige.seals + gainedSeals;
      state = {
        ...state,
        stage: 1,
        health: enemyHealth(1),
        gold: PRESTIGE_RESET_GOLD,
        idleGold: 0,
        idleChakra: 0,
        seconds: 0,
        prestige: {
          ...prevPrestige,
          seals: nextSeals,
          ascensions: prevPrestige.ascensions + 1,
        },
      };
      message = `Sceau du Clan brisé · +${gainedSeals} sceau${gainedSeals > 1 ? 'x' : ''} (${nextSeals} au total, +${nextSeals * 25}% ryō permanents) !`;
      break;
    }
    case 'campaign-node': {
      const node = CAMPAIGN.find(n => n.id === action.id);
      if (!node) break;
      const progress = state.campaign?.progress ?? 0;
      if (node.id > progress + 1) { message = 'Cette mission est encore scellée.'; break; }
      const teamPower = effectiveTeamPower(state, marketPower);
      const requiredPower = action.tacticalWin ? Math.round(node.need * 0.78) : node.need;
      if (teamPower < requiredPower) { message = `Puissance insuffisante (${teamPower} / ${requiredPower} min. même avec bonus tactique).`; break; }
      if (node.challenge && !challengeMet(state.ninjas.slice(0, 4), node.challenge)) { message = `Défi non rempli : ${challengeText(node)}.`; break; }
      if (node.id <= progress) {
        state = { ...state, gold: state.gold + Math.round(node.gold * 0.2) };
        message = `Mission rejouée · +${Math.round(node.gold * 0.2)} ryō.`;
        break;
      }
      const items = { ...state.items };
      if (node.items) for (const key of ['medal', 'potion', 'scroll'] as const) { const count = node.items[key]; if (count) items[key] = (items[key] ?? 0) + count; }
      state = { ...state, gold: state.gold + node.gold, gems: state.gems + node.gems, items, campaign: { progress: node.id }, rpg: { ...state.rpg, xp: state.rpg.xp + (node.boss ? 200 : 80) } };
      message = `Mission accomplie : ${node.name} !`;
      break;
    }
    case 'orb': {
      if (now < runtime.orbReadyAt) { message = 'Aucun orbe disponible pour le moment.'; break; }
      runtime.orbReadyAt = now + 20000 + Math.floor(random() * 10001);
      if (random() < 0.5) {
        const bonus = stageReward(state.stage) * 3;
        state = { ...state, gold: state.gold + bonus };
        message = `Orbe de chakra · +${bonus} ryō !`;
      } else {
        runtime.ultimateAt = Math.min(runtime.ultimateAt, now - 8000);
        message = 'Orbe de chakra · ultime rechargé !';
      }
      break;
    }
    case 'train-ninja': {
      const ninja = state.ninjas.find(n => n.id === action.id);
      if (!ninja) break;
      if (state.chakra < TRAIN_CHAKRA_COST) { message = `Entraînement impossible : ${TRAIN_CHAKRA_COST} chakra requis.`; break; }
      state = { ...state, chakra: state.chakra - TRAIN_CHAKRA_COST, ninjas: state.ninjas.map(n => n.id === action.id ? { ...n, level: n.level + 1, power: n.power + 100 } : n) };
      message = `${ninja.name} s’entraîne au dojo · Niveau ${ninja.level + 1} !`;
      break;
    }
    case 'guild-contribute': {
      const key = new Date(now).toISOString().slice(0, 10);
      if (state.guild?.lastContributionKey === key) { message = 'Contribution quotidienne déjà enregistrée. Revenez demain !'; break; }
      if (state.gold < 500) { message = '500 ryō requis pour contribuer à la guilde.'; break; }
      const oldXp = state.guild?.xp ?? 0;
      const newXp = oldXp + 50;
      const oldLevel = guildLevel(oldXp);
      const newLevel = guildLevel(newXp);
      const week = isoWeekKey(now);
      const sameWeek = state.guild?.weekKey === week;
      state = {
        ...state,
        gold: state.gold - 500,
        gems: state.gems + 25,
        guild: {
          xp: newXp,
          lastContributionKey: key,
          weekKey: week,
          weeklyBossWins: sameWeek ? (state.guild?.weeklyBossWins ?? 0) : 0,
          weeklyClaims: sameWeek ? (state.guild?.weeklyClaims ?? []) : [],
        },
        rpg: { ...state.rpg, xp: state.rpg.xp + 40 },
      };
      message = newLevel > oldLevel
        ? `Guilde niveau ${newLevel} ! +25 gemmes · +50 XP guilde · nouveaux avantages débloqués !`
        : 'Contribution enregistrée · +25 gemmes, +50 XP guilde et +40 XP héros !';
      break;
    }
    case 'guild-boss': {
      const key = new Date(now).toISOString().slice(0, 10);
      if (state.guildBossKey === key) { message = 'Le boss de guilde est déjà vaincu aujourd’hui. Revenez demain !'; break; }
      const level = (state.guildBosses ?? 0) + 1;
      const need = guildBossPower(level);
      const teamPower = effectiveTeamPower(state, marketPower);
      if (teamPower < need) { message = `Le boss de guilde repousse votre équipe · Puissance requise : ${need}.`; break; }
      const gems = 50 + Math.min(150, level * 10);
      const medals = 2 + Math.floor(level / 3);
      const week = isoWeekKey(now);
      const sameWeek = state.guild?.weekKey === week;
      const weeklyBossWins = (sameWeek ? (state.guild?.weeklyBossWins ?? 0) : 0) + 1;
      const oldXp = state.guild?.xp ?? 0;
      const newXp = oldXp + 35;
      state = {
        ...state,
        gems: state.gems + gems,
        gold: state.gold + stageReward(state.stage) * 5,
        items: { ...state.items, medal: (state.items?.medal ?? 0) + medals },
        guildBosses: level,
        guildBossKey: key,
        guild: {
          ...state.guild,
          xp: newXp,
          weekKey: week,
          weeklyBossWins,
          weeklyClaims: sameWeek ? (state.guild?.weeklyClaims ?? []) : [],
        },
        rpg: { ...state.rpg, xp: state.rpg.xp + 150 },
      };
      message = `Boss de guilde vaincu · Niveau ${level} · +${gems} gemmes, +${medals} médailles et +35 XP guilde !`;
      break;
    }
    case 'guild-weekly-claim': {
      const week = isoWeekKey(now);
      const milestone = WEEKLY_RAID_MILESTONES.find(m => m.wins === action.wins);
      if (!milestone) break;
      const sameWeek = state.guild?.weekKey === week;
      const wins = sameWeek ? (state.guild?.weeklyBossWins ?? 0) : 0;
      const claims = sameWeek ? (state.guild?.weeklyClaims ?? []) : [];
      if (wins < milestone.wins) { message = `Encore ${milestone.wins - wins} victoire(s) de raid requise(s) cette semaine.`; break; }
      if (claims.includes(milestone.wins)) { message = 'Récompense hebdomadaire déjà réclamée.'; break; }
      state = {
        ...state,
        gems: state.gems + milestone.gems,
        items: { ...state.items, medal: (state.items?.medal ?? 0) + milestone.medals },
        guild: {
          ...state.guild,
          xp: (state.guild?.xp ?? 0) + 25,
          weekKey: week,
          weeklyBossWins: wins,
          weeklyClaims: [...claims, milestone.wins],
        },
      };
      message = `${milestone.label} · +${milestone.gems} gemmes et +${milestone.medals} médailles !`;
      break;
    }
    case 'hunt-spirit': {
      const spirit = SPIRITS.find(s => s.id === action.id);
      if (!spirit) break;
      const sealed = state.hunts?.spirits ?? [];
      const index = SPIRITS.findIndex(s => s.id === action.id);
      if (sealed.includes(spirit.id)) { message = 'Cet esprit est déjà scellé.'; break; }
      if (index > 0 && !sealed.includes(SPIRITS[index - 1]?.id ?? '')) { message = 'Scellez d’abord l’esprit précédent.'; break; }
      const need = Math.round(spirit.power * (1 - 0.06 * sealed.length));
      const teamPower = effectiveTeamPower(state, marketPower);
      if (teamPower < need) { message = spirit.name + ' vous échappe · Puissance requise : ' + need + '.'; break; }
      state = { ...state, gems: state.gems + spirit.gems, gold: state.gold + 5000 * (index + 1), items: { ...state.items, medal: (state.items?.medal ?? 0) + spirit.medals }, hunts: { spirits: [...sealed, spirit.id], rogues: state.hunts?.rogues ?? [] }, rpg: { ...state.rpg, xp: state.rpg.xp + 150 } };
      message = spirit.kanji + ' ' + spirit.name + ' scellé · +' + spirit.gems + ' gemmes et +' + spirit.medals + ' médailles !';
      break;
    }
    case 'hunt-rogue': {
      const rogue = ROGUES.find(r => r.id === action.id);
      if (!rogue) break;
      const captured = state.hunts?.rogues ?? [];
      const index = ROGUES.findIndex(r => r.id === action.id);
      if (captured.includes(rogue.id)) { message = 'Ce réprouvé est déjà capturé.'; break; }
      const sealedCount = (state.hunts?.spirits ?? []).length;
      if (sealedCount < index + 1) { message = 'Scellez au moins ' + (index + 1) + ' esprit(s) pour traquer ce réprouvé.'; break; }
      const need = Math.round(rogue.power * (1 - 0.06 * captured.length));
      const teamPower = effectiveTeamPower(state, marketPower);
      if (teamPower < need) { message = rogue.name + ' vous repousse · Puissance requise : ' + need + '.'; break; }
      state = { ...state, gems: state.gems + rogue.gems, items: { ...state.items, medal: (state.items?.medal ?? 0) + rogue.medals }, hunts: { spirits: state.hunts?.spirits ?? [], rogues: [...captured, rogue.id] }, rpg: { ...state.rpg, xp: state.rpg.xp + 200 } };
      message = rogue.name + ' capturé · Pupille héritée : ' + rogue.pupil + ' !';
      break;
    }
    case 'expedition-start': {
      const mission = getExpeditionMission(action.missionId);
      if (!mission) break;
      const active = state.expeditions ?? [];
      if (active.length >= MAX_ACTIVE_EXPEDITIONS) {
        message = `Limite atteinte (${MAX_ACTIVE_EXPEDITIONS} expéditions simultanées).`;
        break;
      }
      if (playerLevel(state.rpg.xp) < mission.minHeroLevel) {
        message = `Niveau de héros ${mission.minHeroLevel} requis pour cette expédition.`;
        break;
      }
      const uniqueIds = Array.from(new Set(action.ninjaIds));
      if (uniqueIds.length < mission.minNinjas || uniqueIds.length > mission.maxNinjas) {
        message = `Sélectionnez entre ${mission.minNinjas} et ${mission.maxNinjas} shinobi(s) inactif(s).`;
        break;
      }
      const activeTeamIds = new Set(state.ninjas.slice(0, 4).map(n => n.id));
      const dispatched = getDispatchedNinjaIds(state);
      const squad = uniqueIds.map(id => state.ninjas.find(n => n.id === id)).filter((n): n is NonNullable<typeof n> => Boolean(n));
      if (squad.length !== uniqueIds.length) {
        message = 'Un des shinobis sélectionnés est introuvable.';
        break;
      }
      if (squad.some(n => activeTeamIds.has(n.id))) {
        message = 'Seuls les shinobis hors équipe active peuvent partir en expédition.';
        break;
      }
      if (squad.some(n => dispatched.has(n.id))) {
        message = 'Un shinobi sélectionné est déjà en expédition.';
        break;
      }
      const bonusChancePct = computeExpeditionBonusPct(mission, squad);
      const exp = {
        id: `exp-${now}-${Math.floor(random() * 100000)}`,
        missionId: mission.id,
        ninjaIds: uniqueIds,
        startedAt: now,
        endsAt: now + mission.durationSec * 1000,
        bonusChancePct,
      };
      state = { ...state, expeditions: [...active, exp] };
      message = `${squad.map(n => n.name).join(' & ')} partent vers ${mission.name} !`;
      break;
    }
    case 'expedition-claim': {
      const active = state.expeditions ?? [];
      const exp = active.find(e => e.id === action.id);
      if (!exp) {
        message = 'Expédition introuvable.';
        break;
      }
      if (now < exp.endsAt) {
        message = 'Expédition toujours en cours.';
        break;
      }
      const mission = getExpeditionMission(exp.missionId);
      if (!mission) break;
      const squad = exp.ninjaIds.map(id => state.ninjas.find(n => n.id === id)).filter((n): n is NonNullable<typeof n> => Boolean(n));
      const powerAvg = squad.length ? squad.reduce((sum, n) => sum + n.power, 0) / squad.length : 200;
      const powerMult = Math.min(2, 1 + powerAvg / 4000);
      const libMult = 1 + 0.1 * ((state.rpg.buildings.bibliotheque ?? 1) - 1);
      const goldGain = Math.round(mission.goldReward * powerMult);
      const xpGain = Math.round(mission.xpReward * libMult);
      const gotBonusRare = random() * 100 < exp.bonusChancePct ? 1 : 0;
      const totalRareScrolls = mission.guaranteedRareScrolls + gotBonusRare;
      const items = {
        ...state.items,
        ...(mission.guaranteedScrolls > 0 ? { scroll: (state.items?.scroll ?? 0) + mission.guaranteedScrolls } : {}),
        ...(totalRareScrolls > 0 ? { rareScroll: (state.items?.rareScroll ?? 0) + totalRareScrolls } : {}),
        ...(mission.medalsReward > 0 ? { medal: (state.items?.medal ?? 0) + mission.medalsReward } : {}),
        ...(mission.potionsReward > 0 ? { potion: (state.items?.potion ?? 0) + mission.potionsReward } : {}),
      };
      state = {
        ...state,
        gold: state.gold + goldGain,
        gems: state.gems + mission.gemsReward,
        items,
        expeditions: active.filter(e => e.id !== action.id),
        rpg: { ...state.rpg, xp: state.rpg.xp + xpGain },
      };
      const parts: string[] = [];
      if (totalRareScrolls > 0) parts.push(`+${totalRareScrolls} parchemin${totalRareScrolls > 1 ? 's' : ''} rare${totalRareScrolls > 1 ? 's' : ''}`);
      if (mission.guaranteedScrolls > 0) parts.push(`+${mission.guaranteedScrolls} parchemin`);
      if (mission.medalsReward > 0) parts.push(`+${mission.medalsReward} médaille${mission.medalsReward > 1 ? 's' : ''}`);
      if (mission.gemsReward > 0) parts.push(`+${mission.gemsReward} gemmes`);
      parts.push(`+${goldGain} ryō`);
      message = `${mission.name} terminée · ${parts.join(', ')}${gotBonusRare ? ' (Bonus !)' : ''} !`;
      break;
    }
    case 'expedition-recall': {
      const active = state.expeditions ?? [];
      const exp = active.find(e => e.id === action.id);
      if (!exp) break;
      const mission = getExpeditionMission(exp.missionId);
      state = { ...state, expeditions: active.filter(e => e.id !== action.id) };
      message = `Expédition « ${mission?.name ?? 'secondaire'} » rappelée. Vos shinobis sont disponibles.`;
      break;
    }
    case 'pvp-arena-claim': {
      const safeStreak = Math.max(0, Math.min(50, action.streak));
      const tierBonus = Math.min(1.8, 1 + Math.floor(safeStreak / 2) * 0.15);
      if (action.won) {
        const goldGain = Math.round((450 + state.stage * 45) * tierBonus);
        const gemsGain = Math.min(60, 18 + Math.min(20, safeStreak * 3));
        const medalsGain = safeStreak >= 3 ? 2 : 1;
        const chakraGain = 35 + Math.min(35, safeStreak * 5);
        state = {
          ...state,
          gold: state.gold + goldGain,
          gems: state.gems + gemsGain,
          chakra: state.chakra + chakraGain,
          items: { ...state.items, medal: (state.items?.medal ?? 0) + medalsGain },
          rpg: { ...state.rpg, xp: state.rpg.xp + 70 + safeStreak * 10 },
        };
        message = `Victoire en Arène PvP · +${goldGain.toLocaleString('fr-FR')} ryō, +${gemsGain} gemmes, +${medalsGain} médaille${medalsGain > 1 ? 's' : ''} !`;
      } else {
        const goldGain = Math.round(180 + state.stage * 18);
        const chakraGain = 20;
        state = {
          ...state,
          gold: state.gold + goldGain,
          chakra: state.chakra + chakraGain,
          rpg: { ...state.rpg, xp: state.rpg.xp + 25 },
        };
        message = `Défaite honorable en Arène · +${goldGain.toLocaleString('fr-FR')} ryō et +${chakraGain} chakra.`;
      }
      break;
    }
    case 'pvp-league-chest': {
      const league = PVP_LEAGUES.find((l) => l.id === action.leagueId);
      if (!league) { message = 'Ligue introuvable.'; break; }
      const nextItems = { ...state.items };
      if (league.medals > 0) nextItems.medal = (nextItems.medal ?? 0) + league.medals;
      if (league.scrolls > 0) nextItems.scroll = (nextItems.scroll ?? 0) + league.scrolls;
      if (league.rareScrolls > 0) nextItems.rareScroll = (nextItems.rareScroll ?? 0) + league.rareScrolls;
      state = {
        ...state,
        gold: state.gold + league.gold,
        gems: state.gems + league.gems,
        items: nextItems,
      };
      message = `Coffre de ligue ${league.name} (${league.kanji}) ouvert · +${league.gold.toLocaleString('fr-FR')} ryō, +${league.gems} gemmes, +${league.medals} médaille${league.medals > 1 ? 's' : ''}${league.rareScrolls ? `, +${league.rareScrolls} parchemin${league.rareScrolls > 1 ? 's' : ''} rare${league.rareScrolls > 1 ? 's' : ''}` : ''} !`;
      break;
    }
  }
  if (state === before && ['summon', 'upgrade', 'training', 'building', 'quest', 'daily', 'equip', 'npc-trade'].includes(action.type)) message = 'Action indisponible : ressources ou conditions insuffisantes.';
  return multiPulled ? { state, runtime, message, serverNow: now, multiPulled } : { state, runtime, message, serverNow: now };
}
export const initialActionResult = (now: number): ActionResult => ({ state: createGameState(), runtime: createActionRuntime(now), message: '', serverNow: now });