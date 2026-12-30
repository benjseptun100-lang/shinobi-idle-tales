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
