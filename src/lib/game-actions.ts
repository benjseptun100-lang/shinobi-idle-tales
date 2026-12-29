import { z } from 'zod';
import { ACHIEVEMENTS, CAMPAIGN, PITY_THRESHOLD, SKILLS, TRAIN_CHAKRA_COST, achievementProgress, challengeMet, challengeText, claimLoot, createGameState, evolutionPath, guildBossPower, resolveAttack, ROGUES, SPIRITS, stageReward, summonFromPool, teamPower as computeTeamPower, upgradeNinja, type GameState } from './game';
import { TALENT_RESET_GOLD_COST, canUnlockTalent, getTalentRank, getTalentTreeForNinja, getTeamTalentBonuses } from './talents';
import { claimDaily, claimNpcQuest, equipItem, idleTick, improveBuilding, playerPower, resetDaily, rewardGame, startTraining, tradeNpc } from './rpg';

const empty = <T extends string>(type: T) => z.object({ type: z.literal(type) }).strict();
export const gameActionSchema = z.discriminatedUnion('type', [
  empty('sync'), empty('attack'), empty('ultimate'), empty('loot'), empty('daily'), empty('orb'), empty('guild-boss'), empty('craft-rare-scroll'),
  z.object({ type: z.literal('auto'), enabled: z.boolean(), speed: z.union([z.literal(1), z.literal(2), z.literal(3)]) }).strict(),
  z.object({ type: z.literal('summon'), pool: z.enum(['leaf', 'sand', 'shadow', 'legends']) }).strict(),
  z.object({ type: z.literal('skill'), element: z.enum(['Feu', 'Foudre', 'Terre', 'Vent', 'Taijutsu']) }).strict(),
  z.object({ type: z.literal('evolve'), id: z.number().int().positive() }).strict(),
  z.object({ type: z.literal('train-ninja'), id: z.number().int().positive() }).strict(),
  z.object({ type: z.literal('use-item'), item: z.enum(['potion', 'scroll', 'rareScroll']) }).strict(),
  z.object({ type: z.literal('buy-shop-item'), item: z.enum(['potion', 'scroll', 'medal']) }).strict(),
  z.object({ type: z.literal('unlock-talent'), id: z.number().int().positive(), talentId: z.enum(['chakra_flow', 'chakra_surge', 'ninjutsu_focus', 'ninjutsu_mastery', 'seal_apex']) }).strict(),
  z.object({ type: z.literal('reset-talents'), id: z.number().int().positive() }).strict(),
  z.object({ type: z.literal('achievement'), id: z.string().max(24) }).strict(),
  z.object({ type: z.literal('campaign-node'), id: z.number().int().positive() }).strict(),
  z.object({ type: z.literal('upgrade'), id: z.number().int().positive() }).strict(),
  z.object({ type: z.literal('team'), id: z.number().int().positive(), slot: z.number().int().min(0).max(3).optional() }).strict(),
  z.object({ type: z.literal('training'), key: z.enum(['strength', 'agility', 'spirit']) }).strict(),
  z.object({ type: z.literal('building'), key: z.enum(['dojo', 'forge', 'tower', 'grenier', 'bibliotheque', 'sanctuaire']) }).strict(),
  z.object({ type: z.literal('equip'), id: z.string().max(24) }).strict(),
  z.object({ type: z.literal('npc-trade'), id: z.string().max(24), sell: z.boolean() }).strict(),
  z.object({ type: z.literal('quest'), id: z.enum(['iruka', 'tenten', 'lee', 'tsunade', 'kakashi']) }).strict(),
  z.object({ type: z.literal('profile'), profile: z.object({ codename: z.string().max(24), title: z.string().max(40).refine(value => ['Genin prometteur', 'Maître du chakra', 'Héros du village', 'Ombre légendaire'].includes(value)), emblem: z.enum(['leaf', 'flame', 'moon']), accent: z.enum(['gold', 'cyan', 'green']) }).strict() }).strict(),
  empty('reflex-start'), empty('reflex-hit'), empty('seal'), empty('memory-start'), empty('aim-start'), empty('aim-shot'),
  z.object({ type: z.literal('memory-tap'), sign: z.number().int().min(0).max(3) }).strict(),
  z.object({ type: z.literal('hunt-spirit'), id: z.string().max(12) }).strict(),
  z.object({ type: z.literal('hunt-rogue'), id: z.string().max(12) }).strict(),
]);
export type GameAction = z.infer<typeof gameActionSchema>;
export const SHOP_ITEM_COSTS = { potion: 1500, scroll: 2500, medal: 5000 } as const;
/** Alchemy price of one rare scroll. */
export const RARE_SCROLL_COST = { scrolls: 3, chakra: 150 } as const;
export type ActionRuntime = {
  tickAt: number; battleAt: number; seenAt: number; attackAt: number; ultimateAt: number; orbReadyAt: number; skillAt: number;
  auto: boolean; speed: 1 | 2 | 3; requests: string[]; lastGestureAt: number;
  reflexAt: number | null; seal: number;
  memory: { sequence: number[]; round: number; cursor: number; readyAt: number } | null;
  aim: { startedAt: number; shotAt: number; hits: number; shots: number } | null;
};
export const createActionRuntime = (now: number): ActionRuntime => ({ tickAt: now, battleAt: now, seenAt: now, attackAt: -1000, ultimateAt: -8000, orbReadyAt: now + 20000, skillAt: -20000, auto: true, speed: 1, requests: [], lastGestureAt: 0, reflexAt: null, seal: 0, memory: null, aim: null });
export type ActionResult = { state: GameState; runtime: ActionRuntime; message: string; serverNow: number };
// Only the server provides time, randomness, previous state and owned equipment.
// Guest callers use the same rules locally; their results are never imported.
export function executeGameAction(previous: GameState, previousRuntime: ActionRuntime, action: GameAction, now: number, random: () => number = Math.random, marketPower = 0): ActionResult {
  let state = resetDaily(previous, now);
  const runtime = structuredClone(previousRuntime);
  let message = '';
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
    case 'upgrade': {
      const ninja = state.ninjas.find(n => n.id === action.id);
      if (!ninja) break;
      const result = upgradeNinja(ninja, state.gold);
      if (result.success) state = { ...state, gold: result.gold, ninjas: state.ninjas.map(n => n.id === action.id ? result.ninja : n), upgrades: state.upgrades + 1, rpg: { ...state.rpg, dailyUpgrades: state.rpg.dailyUpgrades + 1 } };
      break;
    }
    case 'team': {
      const index = state.ninjas.findIndex(n => n.id === action.id);
      const slot = Math.max(0, Math.min(3, action.slot ?? 0));
      const current = state.ninjas[slot]; const selected = state.ninjas[index];
      if (index === -1 || !current || !selected || index === slot) break;
      const ninjas = [...state.ninjas]; ninjas[slot] = selected; ninjas[index] = current; state = { ...state, ninjas }; break;
    }
    case 'training': state = startTraining(state, action.key); break;
    case 'building': state = improveBuilding(state, action.key); break;
    case 'equip': state = equipItem(state, action.id); break;
    case 'npc-trade': state = tradeNpc(state, action.id, action.sell); break;
    case 'quest': state = claimNpcQuest(state, action.id); break;
    case 'profile': state = { ...state, profile: action.profile }; break;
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
    case 'skill': {
      const def = SKILLS[action.element];
      if (!def) break;
      if (!state.ninjas.slice(0, 4).some(n => n.element === action.element && n.level >= def.minLevel)) { message = 'Aucun shinobi ne maîtrise ce jutsu.'; break; }
      if (now - runtime.skillAt < def.cd) { message = 'Jutsu en recharge.'; break; }
      if (state.chakra < def.cost) { message = 'Chakra insuffisant.'; break; }
      runtime.skillAt = now;
      state = resolveAttack({ ...state, chakra: state.chakra - def.cost }, false, marketPower, def.mult * (state.hunts?.rogues.includes('genno') ? 1.2 : 1) * (1 + getTeamTalentBonuses(state.ninjas.slice(0, 4)).jutsuPct / 100));
      message = `${def.kanji} ${def.name} !`;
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
      if (action.item === 'potion') { state = { ...state, items, chakra: state.chakra + 100 }; message = 'Potion de chakra · +100 chakra !'; }
      else if (action.item === 'rareScroll') { state = { ...state, items: { ...items, medal: (items.medal ?? 0) + 1 }, chakra: state.chakra + 120, rpg: { ...state.rpg, xp: state.rpg.xp + 750 } }; message = 'Parchemin rare · +750 XP, +120 chakra et +1 médaille d’éveil !'; }
      else { state = { ...state, items, rpg: { ...state.rpg, xp: state.rpg.xp + 250 } }; message = 'Parchemin de sagesse · +250 XP !'; }
      break;
    }
    case 'buy-shop-item': {
      const cost = SHOP_ITEM_COSTS[action.item];
      if (state.gold < cost) { message = 'Ryō insuffisants !'; break; }
      const items = { ...state.items, [action.item]: (state.items?.[action.item] ?? 0) + 1 };
      state = { ...state, gold: state.gold - cost, items };
      message = action.item === 'potion'
        ? 'Potion de chakra achetée · +100 chakra à utiliser !'
        : action.item === 'scroll'
          ? 'Parchemin de sagesse acheté · +250 XP à utiliser !'
          : 'Médaille d’éveil achetée !';
      break;
    }
    case 'craft-rare-scroll': {
      const scrolls = state.items?.scroll ?? 0;
      if (scrolls < RARE_SCROLL_COST.scrolls || state.chakra < RARE_SCROLL_COST.chakra) { message = `Alchimie impossible : ${RARE_SCROLL_COST.scrolls} parchemins de sagesse et ${RARE_SCROLL_COST.chakra} chakra requis.`; break; }
      state = { ...state, chakra: state.chakra - RARE_SCROLL_COST.chakra, items: { ...state.items, scroll: scrolls - RARE_SCROLL_COST.scrolls, rareScroll: (state.items?.rareScroll ?? 0) + 1 } };
      message = 'Parchemin rare forgé !';
      break;
    }
    case 'unlock-talent': {
      const ninja = state.ninjas.find(n => n.id === action.id);
      if (!ninja) break;
      const check = canUnlockTalent(ninja, action.talentId);
      if (!check.ok) { message = check.reason ?? 'Impossible de débloquer ce talent.'; break; }
      const rank = getTalentRank(ninja, action.talentId) + 1;
      state = { ...state, ninjas: state.ninjas.map(n => n.id === action.id ? { ...n, talents: { ...n.talents, [action.talentId]: rank } } : n) };
      message = `${ninja.name} maîtrise ${getTalentTreeForNinja(ninja).find(t => t.id === action.talentId)?.name ?? 'ce talent'} (rang ${rank}) !`;
      break;
    }
    case 'reset-talents': {
      const ninja = state.ninjas.find(n => n.id === action.id);
      if (!ninja) break;
      if (!ninja.talents || Object.keys(ninja.talents).length === 0) { message = 'Aucun talent à réinitialiser.'; break; }
      if (state.gold < TALENT_RESET_GOLD_COST) { message = `Il faut ${TALENT_RESET_GOLD_COST} ryō pour réinitialiser les talents.`; break; }
      state = { ...state, gold: state.gold - TALENT_RESET_GOLD_COST, ninjas: state.ninjas.map(n => { if (n.id !== action.id) return n; const { talents: _cleared, ...rest } = n; return rest; }) };
      message = `Talents de ${ninja.name} réinitialisés · points rendus.`;
      break;
    }
    case 'campaign-node': {
      const node = CAMPAIGN.find(n => n.id === action.id);
      if (!node) break;
      const progress = state.campaign?.progress ?? 0;
      if (node.id > progress + 1) { message = 'Cette mission est encore scellée.'; break; }
      const teamPower = computeTeamPower(state, marketPower);
      if (teamPower < node.need) { message = `Puissance requise : ${node.need}.`; break; }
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
    case 'guild-boss': {
      const key = new Date(now).toISOString().slice(0, 10);
      if (state.guildBossKey === key) { message = 'Le boss de guilde est déjà vaincu aujourd’hui. Revenez demain !'; break; }
      const level = (state.guildBosses ?? 0) + 1;
      const need = guildBossPower(level);
      const teamPower = computeTeamPower(state, marketPower);
      if (teamPower < need) { message = `Le boss de guilde repousse votre équipe · Puissance requise : ${need}.`; break; }
      const gems = 50 + Math.min(150, level * 10);
      const medals = 2 + Math.floor(level / 3);
      state = { ...state, gems: state.gems + gems, gold: state.gold + stageReward(state.stage) * 5, items: { ...state.items, medal: (state.items?.medal ?? 0) + medals }, guildBosses: (state.guildBosses ?? 0) + 1, guildBossKey: key, rpg: { ...state.rpg, xp: state.rpg.xp + 150 } };
      message = `Boss de guilde vaincu · Niveau ${level} · +${gems} gemmes et +${medals} médailles !`;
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
      const teamPower = computeTeamPower(state, marketPower);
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
      const teamPower = computeTeamPower(state, marketPower);
      if (teamPower < need) { message = rogue.name + ' vous repousse · Puissance requise : ' + need + '.'; break; }
      state = { ...state, gems: state.gems + rogue.gems, items: { ...state.items, medal: (state.items?.medal ?? 0) + rogue.medals }, hunts: { spirits: state.hunts?.spirits ?? [], rogues: [...captured, rogue.id] }, rpg: { ...state.rpg, xp: state.rpg.xp + 200 } };
      message = rogue.name + ' capturé · Pupille héritée : ' + rogue.pupil + ' !';
      break;
    }
  }
  if (state === before && ['summon', 'upgrade', 'training', 'building', 'quest', 'daily', 'equip', 'npc-trade'].includes(action.type)) message = 'Action indisponible : ressources ou conditions insuffisantes.';
  return { state, runtime, message, serverNow: now };
}
export const initialActionResult = (now: number): ActionResult => ({ state: createGameState(), runtime: createActionRuntime(now), message: '', serverNow: now });