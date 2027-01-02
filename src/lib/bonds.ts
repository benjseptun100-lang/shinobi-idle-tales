import type { Ninja } from './game';

export type BondDef = {
  id: string;
  name: string;
  kanji: string;
  portraits: [number, number];
  pairLabel: string;
  bonusPowerPct: number;
  bonusGoldPct: number;
  bonusCritPct: number;
  bonusSummary: string;
  lore: string;
};

export const DUO_BONDS: BondDef[] = [
  {
    id: 'rival_eternal',
    name: 'Rivaux Éternels',
    kanji: '絆',
    portraits: [0, 1],
    pairLabel: 'Naruto × Sasuke',
    bonusPowerPct: 8,
    bonusGoldPct: 0,
    bonusCritPct: 6,
    bonusSummary: '+8 % puissance · +6 % dégâts critiques',
    lore: 'Vent et foudre s’unissent lorsque l’horizon s’embrase.',
  },
  {
    id: 'team_seven_heart',
    name: 'Volonté de l’Équipe 7',
    kanji: '桜',
    portraits: [0, 2],
    pairLabel: 'Naruto × Sakura',
    bonusPowerPct: 6,
    bonusGoldPct: 10,
    bonusCritPct: 0,
    bonusSummary: '+6 % puissance · +10 % ryō en combat',
    lore: 'Une promesse forgée sous les cerisiers de Konoha.',
  },
  {
    id: 'copy_blade',
    name: 'Éclairs du Maître',
    kanji: '雷',
    portraits: [1, 3],
    pairLabel: 'Sasuke × Kakashi',
    bonusPowerPct: 7,
    bonusGoldPct: 0,
    bonusCritPct: 8,
    bonusSummary: '+7 % puissance · +8 % dégâts critiques',
    lore: 'Deux lames de foudre guidées par la même précision.',
  },
  {
    id: 'gentle_light',
    name: 'Lumière Bienveillante',
    kanji: '白',
    portraits: [0, 4],
    pairLabel: 'Naruto × Hinata',
    bonusPowerPct: 6,
    bonusGoldPct: 8,
    bonusCritPct: 4,
    bonusSummary: '+6 % puissance · +8 % ryō · +4 % crit',
    lore: 'Regarder droit devant donne des ailes aux deux cœurs.',
  },
  {
    id: 'desert_harmony',
    name: 'Sceau du Désert',
    kanji: '砂',
    portraits: [2, 5],
    pairLabel: 'Sakura × Gaara',
    bonusPowerPct: 7,
    bonusGoldPct: 12,
    bonusCritPct: 0,
    bonusSummary: '+7 % puissance · +12 % ryō',
    lore: 'La terre protectrice veille sur chaque alliance.',
  },
  {
    id: 'crimson_eclipse',
    name: 'Éclipse Écarlate',
    kanji: '月',
    portraits: [1, 6],
    pairLabel: 'Sasuke × Itachi',
    bonusPowerPct: 12,
    bonusGoldPct: 0,
    bonusCritPct: 10,
    bonusSummary: '+12 % puissance · +10 % dégâts critiques',
    lore: 'Dans le silence de la lune rouge, le sacrifice devient force.',
  },
  {
    id: 'spring_of_youth',
    name: 'Flamme de la Jeunesse',
    kanji: '拳',
    portraits: [4, 7],
    pairLabel: 'Hinata × Rock Lee',
    bonusPowerPct: 6,
    bonusGoldPct: 0,
    bonusCritPct: 7,
    bonusSummary: '+6 % puissance · +7 % dégâts critiques',
    lore: 'L’effort pur surpasse tous les prodiges.',
  },
  {
    id: 'astral_oath',
    name: 'Serment des Ombres',
    kanji: '影',
    portraits: [6, 11],
    pairLabel: 'Itachi × Shiden',
    bonusPowerPct: 14,
    bonusGoldPct: 6,
    bonusCritPct: 8,
    bonusSummary: '+14 % puissance · +8 % crit · +6 % ryō',
    lore: 'L’illusion et l’éclair frappent avant le premier souffle.',
  },
  {
    id: 'sannin_oath',
    name: 'Serment des Sannin',
    kanji: '仙',
    portraits: [12, 13],
    pairLabel: 'Jiraiya × Tsunade',
    bonusPowerPct: 15,
    bonusGoldPct: 8,
    bonusCritPct: 6,
    bonusSummary: '+15 % puissance · +6 % crit · +8 % ryō',
    lore: 'Deux légendes du village dont la volonté ne fléchit jamais.',
  },
  {
    id: 'flash_legacy',
    name: 'Héritage de l’Éclair',
    kanji: '閃',
    portraits: [0, 14],
    pairLabel: 'Naruto × Minato',
    bonusPowerPct: 18,
    bonusGoldPct: 6,
    bonusCritPct: 12,
    bonusSummary: '+18 % puissance · +12 % crit · +6 % ryō',
    lore: 'Le souffle du père illumine la lame du fils.',
  },
  {
    id: 'ancient_blood',
    name: 'Flamme Ancestrale',
    kanji: '極',
    portraits: [6, 15],
    pairLabel: 'Itachi × Madara',
    bonusPowerPct: 16,
    bonusGoldPct: 0,
    bonusCritPct: 16,
    bonusSummary: '+16 % puissance · +16 % dégâts critiques',
    lore: 'Deux regards écarlates qui font trembler l’horizon.',
  },
  {
    id: 'founders_duel',
    name: 'Vallée de la Fin',
    kanji: '木',
    portraits: [15, 16],
    pairLabel: 'Madara × Hashirama',
    bonusPowerPct: 22,
    bonusGoldPct: 8,
    bonusCritPct: 14,
    bonusSummary: '+22 % puissance · +14 % crit · +8 % ryō',
    lore: 'Les deux géants fondateurs unissent la forêt et la flamme.',
  },
  {
    id: 'broken_mask',
    name: 'Serment du Pont',
    kanji: '虚',
    portraits: [3, 17],
    pairLabel: 'Kakashi × Obito',
    bonusPowerPct: 17,
    bonusGoldPct: 0,
    bonusCritPct: 18,
    bonusSummary: '+17 % puissance · +18 % dégâts critiques',
    lore: 'Un lien brisé par l’ombre, réuni par deux regards identiques.',
  },
  {
    id: 'six_paths_destiny',
    name: 'Écho de la Pluie',
    kanji: '神',
    portraits: [0, 18],
    pairLabel: 'Naruto × Pain',
    bonusPowerPct: 20,
    bonusGoldPct: 10,
    bonusCritPct: 14,
    bonusSummary: '+20 % puissance · +14 % crit · +10 % ryō',
    lore: 'Deux disciples du même maître s’opposent pour forger la paix.',
  },
  {
    id: 'sannin_legacy',
    name: 'Dualité des Sannin',
    kanji: '蛇',
    portraits: [12, 19],
    pairLabel: 'Jiraiya × Orochimaru',
    bonusPowerPct: 16,
    bonusGoldPct: 10,
    bonusCritPct: 10,
    bonusSummary: '+16 % puissance · +10 % crit · +10 % ryō',
    lore: 'Entre la flamme ermite et la mue interdite, un savoir immense s’éveille.',
  },
  {
    id: 'shadow_strategy',
    name: 'Échiquier de Konoha',
    kanji: '影',
    portraits: [3, 20],
    pairLabel: 'Kakashi × Shikamaru',
    bonusPowerPct: 11,
    bonusGoldPct: 8,
    bonusCritPct: 12,
    bonusSummary: '+11 % puissance · +12 % crit · +8 % ryō',
    lore: 'Deux esprits tactiques qui transforment chaque ouverture en victoire.',
  },
  {
    id: 'youth_gate',
    name: 'Dragon de la Jeunesse',
    kanji: '龍',
    portraits: [7, 21],
    pairLabel: 'Rock Lee × Might Guy',
    bonusPowerPct: 19,
    bonusGoldPct: 0,
    bonusCritPct: 16,
    bonusSummary: '+19 % puissance · +16 % dégâts critiques',
    lore: 'Maître et disciple brûlent d’une même ardeur indomptable.',
  },
  {
    id: 'mist_predators',
    name: 'Lune sur la Brume',
    kanji: '鮫',
    portraits: [6, 22],
    pairLabel: 'Itachi × Kisame',
    bonusPowerPct: 16,
    bonusGoldPct: 10,
    bonusCritPct: 10,
    bonusSummary: '+16 % puissance · +10 % crit · +10 % ryō',
    lore: 'Le silence écarlate et l’océan sombre avancent d’un seul pas.',
  },
  {
    id: 'art_explosion',
    name: 'Foudre & Argile',
    kanji: '爆',
    portraits: [1, 23],
    pairLabel: 'Sasuke × Deidara',
    bonusPowerPct: 12,
    bonusGoldPct: 8,
    bonusCritPct: 12,
    bonusSummary: '+12 % puissance · +12 % crit · +8 % ryō',
    lore: 'Un affrontement artistique entre précision foudroyante et déflagration.',
  },
];

export type ActiveBondStatus = {
  bond: BondDef;
  owned: boolean;
  active: boolean;
};

export function evaluateDuoBonds(allNinjas: Ninja[], activeTeam: Ninja[]): {
  statuses: ActiveBondStatus[];
  activeBonds: BondDef[];
  ownedCount: number;
  activeCount: number;
  totalPowerPct: number;
  totalGoldPct: number;
  totalCritPct: number;
} {
  const ownedPortraits = new Set(allNinjas.map((n) => n.portrait));
  const activePortraits = new Set(activeTeam.slice(0, 4).map((n) => n.portrait));

  const statuses: ActiveBondStatus[] = DUO_BONDS.map((bond) => {
    const owned = ownedPortraits.has(bond.portraits[0]) && ownedPortraits.has(bond.portraits[1]);
    const active = activePortraits.has(bond.portraits[0]) && activePortraits.has(bond.portraits[1]);
    return { bond, owned, active };
  });

  const activeBonds = statuses.filter((s) => s.active).map((s) => s.bond);
  return {
    statuses,
    activeBonds,
    ownedCount: statuses.filter((s) => s.owned).length,
    activeCount: activeBonds.length,
    totalPowerPct: activeBonds.reduce((acc, b) => acc + b.bonusPowerPct, 0),
    totalGoldPct: activeBonds.reduce((acc, b) => acc + b.bonusGoldPct, 0),
    totalCritPct: activeBonds.reduce((acc, b) => acc + b.bonusCritPct, 0),
  };
}
