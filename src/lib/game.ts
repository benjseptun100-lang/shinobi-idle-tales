import { WEEKLY_RAID_MILESTONES, createRpgState, guildIdleBonus, guildLevel, guildNextLevelXp, guildPowerBonus, isoWeekKey, playerPower, type RpgState } from './rpg';
import type { ActiveExpedition } from './expeditions';
import { getNinjaTalentBonuses, getTeamTalentBonuses, type TalentNodeId } from './talents';
import { getPrestigeStats, type RelicId } from './prestige';
export { WEEKLY_RAID_MILESTONES, guildIdleBonus, guildLevel, guildNextLevelXp, guildPowerBonus, isoWeekKey };
export type GuildProgress = {
  xp: number;
  lastContributionKey?: string;
  weekKey?: string;
  weeklyBossWins?: number;
  weeklyClaims?: number[];
};
export type TeamSynergy = { label: string; description: string; bonusPct: number };
export function getTeamSynergies(team: Ninja[]): TeamSynergy[] {
  const active = team.slice(0, 4);
  if (!active.length) return [];
  const synergies: TeamSynergy[] = [];
  const elements = new Map<string, number>();
  const roles = new Set<string>();
  let eliteCount = 0;
  for (const n of active) {
    elements.set(n.element, (elements.get(n.element) ?? 0) + 1);
    roles.add(n.role);
    if (n.rarity === 'SSR' || n.rarity === 'UR') eliteCount++;
  }
  const elementBonuses: Record<string, { label: string; pct: number }> = {
    Feu: { label: 'Ardeur Écarlate', pct: 6 },
    Foudre: { label: 'Célérité d’Éclair', pct: 6 },
    Terre: { label: 'Bastion Tellurique', pct: 5 },
    Vent: { label: 'Courant d’Azur', pct: 6 },
    Taijutsu: { label: 'Corps d’Acier', pct: 6 },
  };
  for (const [el, count] of elements.entries()) {
    if (count >= 2 && elementBonuses[el]) {
      const b = elementBonuses[el];
      synergies.push({ label: b.label, description: `${count}× ${el}`, bonusPct: b.pct });
    }
  }
  if (elements.size >= 4) {
    synergies.push({ label: 'Harmonie des 4 Voies', description: '4 éléments distincts', bonusPct: 12 });
  }
  if (eliteCount >= 3) {
    synergies.push({ label: 'Élite du Village', description: `${eliteCount}× SSR/UR`, bonusPct: 8 });
  }
  if (roles.size >= 3) {
    synergies.push({ label: 'Formation Équilibrée', description: `${roles.size} rôles`, bonusPct: 5 });
  }
  return synergies;
}
export type Ninja = {
  id: number;
  name: string;
  role: string;
  element: string;
  rarity: string;
  level: number;
  power: number;
  portrait: number;
  grade?: number;
  transcendence?: number;
  talents?: Partial<Record<TalentNodeId, number>>;
};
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
  { id: 13, name: 'Jiraiya', role: 'Ermite', element: 'Feu', rarity: 'SSR', level: 1, power: 200, portrait: 12 },
  { id: 14, name: 'Tsunade', role: 'Hokage', element: 'Terre', rarity: 'SSR', level: 1, power: 200, portrait: 13 },
  { id: 15, name: 'Minato', role: 'Éclair', element: 'Vent', rarity: 'UR', level: 1, power: 200, portrait: 14 },
  { id: 16, name: 'Madara', role: 'Conquérant', element: 'Feu', rarity: 'UR', level: 1, power: 200, portrait: 15 },
  { id: 17, name: 'Hashirama', role: 'Fondateur', element: 'Terre', rarity: 'UR', level: 1, power: 200, portrait: 16 },
  { id: 18, name: 'Obito', role: 'Fantôme', element: 'Foudre', rarity: 'UR', level: 1, power: 200, portrait: 17 },
  { id: 19, name: 'Pain', role: 'Souverain', element: 'Vent', rarity: 'UR', level: 1, power: 200, portrait: 18 },
  { id: 20, name: 'Orochimaru', role: 'Alchimiste', element: 'Terre', rarity: 'SSR', level: 1, power: 200, portrait: 19 },
  { id: 21, name: 'Shikamaru', role: 'Stratège', element: 'Terre', rarity: 'SR', level: 1, power: 200, portrait: 20 },
  { id: 22, name: 'Might Guy', role: 'Maître', element: 'Taijutsu', rarity: 'UR', level: 1, power: 200, portrait: 21 },
  { id: 23, name: 'Kisame', role: 'Bretteur', element: 'Vent', rarity: 'SSR', level: 1, power: 200, portrait: 22 },
  { id: 24, name: 'Deidara', role: 'Artiste', element: 'Feu', rarity: 'SR', level: 1, power: 200, portrait: 23 },
];
export const summonPools = [
  { id: 'leaf', name: 'Volonté de la Feuille', subtitle: 'Les liens de Konoha', portraits: [0, 1, 2, 3, 4, 7, 12, 16, 20, 21], featured: 21 },
  { id: 'sand', name: 'Gardiens du Sable', subtitle: 'Terre, défense et détermination', portraits: [2, 4, 5, 7, 13, 16, 19, 20, 23], featured: 13 },
  { id: 'shadow', name: 'Ombres légendaires', subtitle: 'Illusions et maîtres de la foudre', portraits: [1, 3, 6, 7, 8, 9, 10, 11, 15, 17, 18, 19, 22, 23], featured: 18 },
  { id: 'legend', name: 'Panthéon Légendaire', subtitle: 'Hokage, Sannin & seigneurs UR', portraits: [0, 3, 6, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22], featured: 16 },
] as const;
export type SummonPoolId = typeof summonPools[number]['id'];
export const PITY_THRESHOLD = 40;
export const MULTI_SUMMON_COUNT = 10;
export const MULTI_SUMMON_COST = 1350; // 10% discount vs 1500
export function summonFromPool(s: GameState, poolId: SummonPoolId, roll: number): GameState {
  const pool = summonPools.find(p => p.id === poolId);
  if (!pool || !Number.isFinite(roll) || roll < 0 || roll >= 1 || s.ninjas.length >= 10000) return s;
  const pity = s.pity ?? 0;
  const guaranteed = pity + 1 >= PITY_THRESHOLD;
  const portrait = guaranteed ? pool.featured : pool.portraits[Math.floor(roll * pool.portraits.length)];
  const template = ninjaCatalog.find(n => n.portrait === portrait);
  if (!template) return s;
  const recruited = recruitNinja(s, template, Math.max(0, ...s.ninjas.map(n => n.id)) + 1);
  return recruited === s ? s : { ...recruited, pity: portrait === pool.featured ? 0 : pity + 1 };
}
export function summonTenFromPool(
  s: GameState,
  poolId: SummonPoolId,
  rolls: number[]
): { state: GameState; pulled: { portrait: number; isNew: boolean; isPity: boolean; newGrade?: number }[] } {
  const pool = summonPools.find(p => p.id === poolId);
  if (!pool || s.gems < MULTI_SUMMON_COST || s.ninjas.length >= 10000) {
    return { state: s, pulled: [] };
  }
  let next: GameState = { ...s, gems: s.gems - MULTI_SUMMON_COST };
  const pulled: { portrait: number; isNew: boolean; isPity: boolean; newGrade?: number }[] = [];
  for (let i = 0; i < MULTI_SUMMON_COUNT; i++) {
    const rawRoll = rolls[i] ?? Math.random();
    const roll = Number.isFinite(rawRoll) && rawRoll >= 0 && rawRoll < 1 ? rawRoll : 0;
    const pity = next.pity ?? 0;
    const guaranteed = pity + 1 >= PITY_THRESHOLD;
    const portrait = guaranteed ? pool.featured : pool.portraits[Math.floor(roll * pool.portraits.length)];
    const template = ninjaCatalog.find(n => n.portrait === portrait);
    if (!template) continue;
    const twin = next.ninjas.find(n => n.portrait === template.portrait);
    if (twin) {
      const newGrade = (twin.grade ?? 0) + 1;
      next = {
        ...next,
        summons: next.summons + 1,
        pity: portrait === pool.featured ? 0 : pity + 1,
        ninjas: next.ninjas.map(n =>
          n.id === twin.id ? { ...n, grade: newGrade, power: Math.round(n.power * 1.08) } : n
        ),
      };
      pulled.push({ portrait: template.portrait, isNew: false, isPity: guaranteed, newGrade });
    } else {
      const id = Math.max(0, ...next.ninjas.map(n => n.id)) + 1;
      next = {
        ...next,
        summons: next.summons + 1,
        pity: portrait === pool.featured ? 0 : pity + 1,
        ninjas: [...next.ninjas, { ...template, id, level: 1, power: 200 }],
      };
      pulled.push({ portrait: template.portrait, isNew: true, isPity: guaranteed });
    }
  }
  return { state: next, pulled };
}
export const MANUAL_ATTACK_COOLDOWN = 300;
export const TRAIN_CHAKRA_COST = 60;
export function manualAttack(s: GameState, now: number, lastAttack: number, marketPower = 0) {
  if (!Number.isFinite(now) || now - lastAttack < MANUAL_ATTACK_COOLDOWN) return { state: s, lastAttack };
  return { state: resolveAttack(s, false, marketPower), lastAttack: now };
}
export const upgradeCost = (level: number) => level * 40;
export const totalUpgradeCost = (level: number, count: number): number => {
  let total = 0;
  for (let i = 0; i < count; i++) total += upgradeCost(level + i);
  return total;
};
export const battleDamage = (power: number, ultimate = false, mult = 1) => Math.round(power / 95) * (ultimate ? 4 : 1) * mult;
export const enemyHealth = (stage: number) => 300 + stage * 60;
export const stageReward = (stage: number) => 180 + stage * 20;
export const guildBossPower = (level: number) => 5000 * level;
export type CampaignChallenge = { type: 'element'; element: string } | { type: 'level'; level: number } | { type: 'rarity'; rarity: string };
export type CampaignNode = { id: number; name: string; chapter: number; need: number; gold: number; gems: number; items?: { medal?: number; potion?: number; scroll?: number }; boss?: boolean; challenge?: CampaignChallenge };
export function challengeText(node: CampaignNode): string {
  const c = node.challenge;
  if (!c) return '';
  if (c.type === 'element') return `un ninja ${c.element} doit figurer dans l’équipe`;
  if (c.type === 'level') return `toute l’équipe doit atteindre le niveau ${c.level}`;
  return `un ninja ${c.rarity} ou plus doit figurer dans l’équipe`;
}
export function challengeMet(team: Ninja[], c: CampaignChallenge): boolean {
  if (c.type === 'element') return team.some(n => n.element === c.element);
  if (c.type === 'level') return team.every(n => n.level >= c.level);
  return team.some(n => n.rarity === c.rarity || n.rarity === 'UR');
}
export const CAMPAIGN: CampaignNode[] = [
  { id: 1, name: 'Sentier des Feuilles', chapter: 1, need: 1500, gold: 600, gems: 20, items: { potion: 1 } },
  { id: 2, name: 'Le Ruisseau Murmure', chapter: 1, need: 2500, gold: 800, gems: 25 },
  { id: 3, name: 'Bosquet des Ombres', chapter: 1, need: 4000, gold: 1000, gems: 25, items: { scroll: 1 }, challenge: { type: 'element', element: 'Vent' } },
  { id: 4, name: 'Autel de Mousse', chapter: 1, need: 6000, gold: 1200, gems: 30, items: { potion: 1 }, challenge: { type: 'level', level: 8 } },
  { id: 5, name: 'Le Sanglier de Fer', chapter: 1, need: 8000, gold: 2000, gems: 50, items: { medal: 3 }, boss: true, challenge: { type: 'element', element: 'Terre' } },
  { id: 6, name: 'Gué des Lanternes', chapter: 2, need: 10000, gold: 1600, gems: 30, challenge: { type: 'level', level: 10 } },
  { id: 7, name: 'La Brace du Milieu', chapter: 2, need: 13000, gold: 2000, gems: 35, items: { scroll: 1 }, challenge: { type: 'element', element: 'Foudre' } },
  { id: 8, name: 'Le Miroir de Brume', chapter: 2, need: 16000, gold: 2400, gems: 35, items: { potion: 1 }, challenge: { type: 'rarity', rarity: 'SSR' } },
  { id: 9, name: 'Chemin des Échos', chapter: 2, need: 20000, gold: 2800, gems: 40, challenge: { type: 'level', level: 12 } },
  { id: 10, name: 'Le Serpent-Garde', chapter: 2, need: 24000, gold: 4000, gems: 70, items: { medal: 5 }, boss: true, challenge: { type: 'element', element: 'Vent' } },
  { id: 11, name: 'Porte des Sceaux', chapter: 3, need: 29000, gold: 3600, gems: 45, items: { potion: 1 }, challenge: { type: 'element', element: 'Feu' } },
  { id: 12, name: 'Galerie des Lames', chapter: 3, need: 34000, gold: 4200, gems: 50, items: { scroll: 2 }, challenge: { type: 'level', level: 16 } },
  { id: 13, name: 'Le Puits de Chakra', chapter: 3, need: 40000, gold: 4800, gems: 55, challenge: { type: 'element', element: 'Terre' } },
  { id: 14, name: 'Salle du Trône Brisé', chapter: 3, need: 47000, gold: 5400, gems: 60, items: { potion: 1 }, challenge: { type: 'level', level: 17 } },
  { id: 15, name: 'Le Renégat Masqué', chapter: 3, need: 55000, gold: 8000, gems: 120, items: { medal: 8, scroll: 2 }, boss: true, challenge: { type: 'level', level: 18 } },
  { id: 16, name: 'Vallée des Cendres', chapter: 4, need: 63000, gold: 6000, gems: 65, items: { potion: 1 }, challenge: { type: 'element', element: 'Feu' } },
  { id: 17, name: 'Pont des Corbeaux', chapter: 4, need: 72000, gold: 6800, gems: 70, challenge: { type: 'level', level: 20 } },
  { id: 18, name: 'La Forge Silencieuse', chapter: 4, need: 82000, gold: 7600, gems: 75, items: { scroll: 2 }, challenge: { type: 'element', element: 'Taijutsu' } },
  { id: 19, name: 'Escalier des Étoiles', chapter: 4, need: 95000, gold: 8800, gems: 85, items: { potion: 1 }, challenge: { type: 'rarity', rarity: 'SSR' } },
  { id: 20, name: 'La Guêpe Écarlate', chapter: 4, need: 110000, gold: 12000, gems: 150, items: { medal: 12 }, boss: true, challenge: { type: 'element', element: 'Foudre' } },
  { id: 21, name: 'Dune de Sel Blanc', chapter: 5, need: 128000, gold: 9600, gems: 90, challenge: { type: 'level', level: 22 } },
  { id: 22, name: 'Le Temple Englouti', chapter: 5, need: 148000, gold: 10800, gems: 100, items: { scroll: 2 }, challenge: { type: 'element', element: 'Vent' } },
  { id: 23, name: 'Cratère de Minuit', chapter: 5, need: 170000, gold: 12000, gems: 110, items: { potion: 1 }, challenge: { type: 'rarity', rarity: 'SSR' } },
  { id: 24, name: 'Chambre des Mirages', chapter: 5, need: 195000, gold: 13500, gems: 120, challenge: { type: 'level', level: 25 } },
  { id: 25, name: 'Le Shōgun d’Argile', chapter: 5, need: 225000, gold: 20000, gems: 300, items: { medal: 15, scroll: 3 }, boss: true, challenge: { type: 'level', level: 30 } },
  { id: 26, name: 'La Plaine des Cendres', chapter: 6, need: 260000, gold: 23000, gems: 130, items: { potion: 2 }, challenge: { type: 'element', element: 'Terre' } },
  { id: 27, name: 'Le Pont de Brume', chapter: 6, need: 300000, gold: 26000, gems: 130, challenge: { type: 'level', level: 35 } },
  { id: 28, name: 'La Forge Hurleuse', chapter: 6, need: 345000, gold: 29000, gems: 140, items: { scroll: 2 }, challenge: { type: 'element', element: 'Foudre' } },
  { id: 29, name: 'Le Jardin Pétrifié', chapter: 6, need: 395000, gold: 32000, gems: 140, challenge: { type: 'rarity', rarity: 'SSR' } },
  { id: 30, name: 'La Matriarche des Cendres', chapter: 6, need: 450000, gold: 40000, gems: 350, items: { medal: 20, scroll: 4 }, boss: true, challenge: { type: 'level', level: 40 } },
];
export type SkillDef = { name: string; kanji: string; cost: number; mult: number; cd: number; minLevel: number };
export const SKILLS: Record<string, SkillDef> = {
  Feu: { name: 'Braise Éternelle', kanji: '炎', cost: 45, mult: 3, cd: 12000, minLevel: 10 },
  Foudre: { name: 'Éclair Traçant', kanji: '雷', cost: 35, mult: 2, cd: 8000, minLevel: 5 },
  Terre: { name: 'Poing Sismique', kanji: '岩', cost: 40, mult: 2.5, cd: 10000, minLevel: 8 },
  Vent: { name: 'Lame Cyclone', kanji: '風', cost: 40, mult: 2.2, cd: 9000, minLevel: 6 },
  Taijutsu: { name: 'Danse des Cent Poings', kanji: '拳', cost: 30, mult: 1.8, cd: 7000, minLevel: 4 },
};
const STAGE_ELEMENTS = ['Feu', 'Foudre', 'Terre', 'Vent', 'Taijutsu'] as const;
export type ElementName = (typeof STAGE_ELEMENTS)[number];
export const ELEMENT_WEAKNESS: Record<ElementName, ElementName> = {
  Feu: 'Vent',
  Vent: 'Foudre',
  Foudre: 'Terre',
  Terre: 'Taijutsu',
  Taijutsu: 'Feu',
};
export function getStageEnemyAffinity(stage: number): {
  element: ElementName;
  weakness: ElementName;
  kanji: string;
  weakKanji: string;
} {
  const element = STAGE_ELEMENTS[Math.abs(stage - 1) % STAGE_ELEMENTS.length] ?? 'Feu';
  const weakness = ELEMENT_WEAKNESS[element];
  return {
    element,
    weakness,
    kanji: SKILLS[element]?.kanji ?? '炎',
    weakKanji: SKILLS[weakness]?.kanji ?? '風',
  };
}
export function evolutionPath(ninja: Ninja): { rarity: string; medals: number; level: number } | null {
  if (ninja.rarity === 'SR') return { rarity: 'SSR', medals: 12, level: 15 };
  if (ninja.rarity === 'SSR') return { rarity: 'UR', medals: 30, level: 30 };
  return null;
}
export const TRANSCENDENCE_MAX = 5;
export const TRANSCENDENCE_ROMAN = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ'] as const;
export function transcendenceCost(currentRank: number): { grades: number; medals: number; gold: number } {
  const rank = Math.max(0, Math.min(TRANSCENDENCE_MAX - 1, currentRank));
  return {
    grades: 2 + rank,
    medals: 6 + rank * 4,
    gold: 4000 * (rank + 1),
  };
}
export function getTranscendenceBonuses(ninja: Pick<Ninja, 'rarity' | 'transcendence'>): {
  rank: number;
  powerPct: number;
  ultPct: number;
  crest: string;
} {
  const rank =
    ninja.rarity === 'UR'
      ? Math.max(0, Math.min(TRANSCENDENCE_MAX, ninja.transcendence ?? 0))
      : 0;
  return {
    rank,
    powerPct: rank * 18,
    ultPct: rank * 6,
    crest: rank > 0 ? TRANSCENDENCE_ROMAN[rank - 1] ?? 'Ⅰ' : '',
  };
}
export function canTranscendNinja(ninja: Ninja, medals: number, gold: number): boolean {
  if (ninja.rarity !== 'UR') return false;
  const rank = ninja.transcendence ?? 0;
  if (rank >= TRANSCENDENCE_MAX) return false;
  const cost = transcendenceCost(rank);
  const hasMaterial = (ninja.grade ?? 0) >= cost.grades || medals >= cost.medals;
  return hasMaterial && gold >= cost.gold;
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
  { id: 'campaign-30', name: 'La Matriarche des Cendres vaincue', target: 30, metric: 'campaign', gems: 500 },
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
  items?: { medal?: number; potion?: number; scroll?: number; rareScroll?: number };
  pity?: number;
  achievements?: string[];
  loginStreak?: number;
  lastLoginKey?: string;
  guildBosses?: number;
  guildBossKey?: string;
  guild?: GuildProgress;
  hunts?: { spirits: string[]; rogues: string[] };
  expeditions?: ActiveExpedition[];
  prestige?: {
    seals: number;
    ascensions: number;
    spentSeals?: number;
    relics?: Partial<Record<RelicId, number>>;
  };
  rpg: RpgState;
};
export function teamPowerBreakdown(s: GameState, marketPower = 0) {
  const active = s.ninjas.slice(0, 4);
  const rawTeamBase = active.reduce((sum, n) => sum + n.power, 0);
  const teamBase = active.reduce((sum, n) => {
    const tBonus = getNinjaTalentBonuses(n);
    const trBonus = getTranscendenceBonuses(n);
    return sum + Math.round(n.power * (1 + (tBonus.powerPct + trBonus.powerPct) / 100));
  }, 0);
  const transcendUltBonus = active.reduce((sum, n) => sum + getTranscendenceBonuses(n).ultPct, 0);
  const talentPowerBonus = Math.max(0, teamBase - rawTeamBase);
  const teamTalents = getTeamTalentBonuses(active);
  const heroBase = playerPower(s.rpg);
  const base = teamBase + heroBase + Math.max(0, marketPower);
  const synergies = getTeamSynergies(active);
  const synergyPct = synergies.reduce((sum, syn) => sum + syn.bonusPct, 0);
  const guildPct = Math.round(guildPowerBonus(s.guild?.xp ?? 0) * 100);
  const prestigePct = getPrestigeStats(s).powerBonusPct;
  const total = Math.round(base * (1 + (synergyPct + guildPct + prestigePct) / 100));
  return { teamBase, talentPowerBonus, teamTalents, transcendUltBonus, heroBase, base, synergies, synergyPct, guildPct, prestigePct, total };
}
export function effectiveTeamPower(s: GameState, marketPower = 0): number {
  return teamPowerBreakdown(s, marketPower).total;
}
export function createGameState(): GameState {
  return { ninjas: initialNinjas.map(n => ({ ...n })), gold: 12480, gems: 850, chakra: 0, stage: 1, health: enemyHealth(1), wins: 0, upgrades: 0, summons: 0, seconds: 0, idleGold: 240, idleChakra: 120, claimed: false, missionClaimed: false, profile: { codename: 'Shinobi', title: 'Genin prometteur', emblem: 'leaf', accent: 'gold' }, minigames: { reflexBest: 0, scrollScore: 0 }, campaign: { progress: 0 }, items: {}, pity: 0, achievements: [], loginStreak: 0, lastLoginKey: '', guild: { xp: 0, weeklyBossWins: 0, weeklyClaims: [] }, rpg: createRpgState() };
}
export function resolveAttack(s: GameState, ultimate = false, marketPower = 0, mult = 1): GameState {
  const power = effectiveTeamPower(s, marketPower);
  const talents = getTeamTalentBonuses(s.ninjas.slice(0, 4));
  const transcendUltPct = s.ninjas.slice(0, 4).reduce((sum, n) => sum + getTranscendenceBonuses(n).ultPct, 0);
  const prestige = getPrestigeStats(s);
  const ultMult = ultimate ? 1 + (talents.ultimatePct + prestige.ultimateBonusPct + transcendUltPct) / 100 : 1;
  const health = s.health - battleDamage(power, ultimate, mult * ultMult);
  if (health <= 0) {
    const goldGain = Math.round(stageReward(s.stage) * (1 + talents.goldPct / 100) * prestige.goldMultiplier);
    const chakraGain = 8 + talents.chakraOnWin + prestige.chakraOnWinBonus;
    return {
      ...s,
      stage: s.stage + 1,
      health: enemyHealth(s.stage + 1),
      gold: s.gold + goldGain,
      chakra: s.chakra + chakraGain,
      wins: s.wins + 1,
      rpg: { ...s.rpg, xp: s.rpg.xp + 40, dailyWins: s.rpg.dailyWins + 1 },
    };
  }
  return { ...s, health };
}
export function claimLoot(s: GameState): GameState {
  const prestige = getPrestigeStats(s);
  const goldGain = Math.round(s.idleGold * prestige.goldMultiplier * prestige.idleMultiplier);
  const chakraGain = Math.round(s.idleChakra * prestige.idleMultiplier);
  return { ...s, gold: s.gold + goldGain, chakra: s.chakra + chakraGain, idleGold: 0, idleChakra: 0, seconds: 0, claimed: true, rpg: { ...s.rpg, dailyLoot: true } };
}
export function recruitNinja(s: GameState, template: Ninja, id: number): GameState {
  if (s.gems < 150) return s;
  const twin = s.ninjas.find(n => n.portrait === template.portrait);
  if (twin) return { ...s, gems: s.gems - 150, summons: s.summons + 1, ninjas: s.ninjas.map(n => n.id === twin.id ? { ...n, grade: (n.grade ?? 0) + 1, power: Math.round(n.power * 1.08) } : n) };
  return { ...s, gems: s.gems - 150, summons: s.summons + 1, ninjas: [...s.ninjas, { ...template, id, level: 1, power: 200 }] };
}
export type WildSpirit = { id: string; name: string; kanji: string; power: number; gems: number; medals: number };
export const SPIRITS: WildSpirit[] = [
  { id: 'enka', name: 'Enka, la Braise Vagabonde', kanji: '炎', power: 300000, gems: 80, medals: 3 },
  { id: 'gansho', name: 'Ganshō, le Colosse de Roche', kanji: '岩', power: 420000, gems: 100, medals: 4 },
  { id: 'raika', name: 'Raika, l’Éclair Sylvestre', kanji: '雷', power: 560000, gems: 120, medals: 5 },
  { id: 'sofu', name: 'Sōfu, le Tourbillon Blanc', kanji: '風', power: 720000, gems: 150, medals: 6 },
  { id: 'kuroi', name: 'Kuroi, l’Ombre sans Nom', kanji: '闇', power: 900000, gems: 180, medals: 8 },
];
export type RogueNinja = { id: string; name: string; pupil: string; power: number; gems: number; medals: number };
export const ROGUES: RogueNinja[] = [
  { id: 'reiko', name: 'Reikō la Rôdeuse', pupil: 'la Prunelle Panoptique', power: 380000, gems: 250, medals: 10 },
  { id: 'genno', name: 'Gennō le Tisseur', pupil: 'le Maëlstrom Écarlate', power: 520000, gems: 300, medals: 12 },
  { id: 'hozan', name: 'Hōzan l’Empaleur', pupil: 'le Sceau de Fer', power: 700000, gems: 350, medals: 15 },
  { id: 'miyu', name: 'Miyu la Silencieuse', pupil: 'l’Œil de Lune', power: 950000, gems: 450, medals: 20 },
];