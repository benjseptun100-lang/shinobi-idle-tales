export type ReactionElement = 'Feu' | 'Foudre' | 'Terre' | 'Vent' | 'Taijutsu';

export type ElementalReactionDef = {
  id: string;
  name: string;
  kanji: string;
  pair: [ReactionElement, ReactionElement];
  mult: number;
  bonusChakra: number;
  guardChip: number;
  tone: 'crimson' | 'azure' | 'gold' | 'jade';
  shortEffect: string;
};

export const REACTION_WINDOW_MS = 7500;

export const ELEMENTAL_REACTIONS: ElementalReactionDef[] = [
  {
    id: 'ember_storm',
    name: 'Tempête de Braises',
    kanji: '嵐',
    pair: ['Feu', 'Vent'],
    mult: 2.2,
    bonusChakra: 15,
    guardChip: 30,
    tone: 'crimson',
    shortEffect: '×2,2 dégâts · +15 chakra',
  },
  {
    id: 'scarlet_plasma',
    name: 'Plasma Écarlate',
    kanji: '閃',
    pair: ['Feu', 'Foudre'],
    mult: 2.4,
    bonusChakra: 10,
    guardChip: 35,
    tone: 'crimson',
    shortEffect: '×2,4 dégâts · Garde −35%',
  },
  {
    id: 'magma_crush',
    name: 'Brèche de Magma',
    kanji: '熔',
    pair: ['Feu', 'Terre'],
    mult: 2.1,
    bonusChakra: 12,
    guardChip: 40,
    tone: 'gold',
    shortEffect: '×2,1 dégâts · Garde −40%',
  },
  {
    id: 'blazing_fist',
    name: 'Poing Ardent',
    kanji: '烈',
    pair: ['Feu', 'Taijutsu'],
    mult: 2.0,
    bonusChakra: 18,
    guardChip: 26,
    tone: 'crimson',
    shortEffect: '×2,0 dégâts · +18 chakra',
  },
  {
    id: 'razor_tempest',
    name: 'Orage Tranchant',
    kanji: '霹',
    pair: ['Foudre', 'Vent'],
    mult: 2.35,
    bonusChakra: 14,
    guardChip: 30,
    tone: 'azure',
    shortEffect: '×2,35 dégâts · +14 chakra',
  },
  {
    id: 'magnetic_fracture',
    name: 'Fracture Magnétique',
    kanji: '磁',
    pair: ['Foudre', 'Terre'],
    mult: 2.15,
    bonusChakra: 12,
    guardChip: 42,
    tone: 'azure',
    shortEffect: '×2,15 dégâts · Garde −42%',
  },
  {
    id: 'volt_strike',
    name: 'Frappe Voltaïque',
    kanji: '迅',
    pair: ['Foudre', 'Taijutsu'],
    mult: 2.25,
    bonusChakra: 16,
    guardChip: 28,
    tone: 'azure',
    shortEffect: '×2,25 dégâts · +16 chakra',
  },
  {
    id: 'sand_vortex',
    name: 'Vortex de Granit',
    kanji: '砂',
    pair: ['Terre', 'Vent'],
    mult: 2.0,
    bonusChakra: 18,
    guardChip: 32,
    tone: 'jade',
    shortEffect: '×2,0 dégâts · +18 chakra',
  },
  {
    id: 'seismic_blow',
    name: 'Impact Tellurique',
    kanji: '震',
    pair: ['Terre', 'Taijutsu'],
    mult: 2.2,
    bonusChakra: 12,
    guardChip: 45,
    tone: 'gold',
    shortEffect: '×2,2 dégâts · Garde −45%',
  },
  {
    id: 'celestial_gale',
    name: 'Rafale Céleste',
    kanji: '旋',
    pair: ['Vent', 'Taijutsu'],
    mult: 2.1,
    bonusChakra: 22,
    guardChip: 26,
    tone: 'jade',
    shortEffect: '×2,1 dégâts · +22 chakra',
  },
];

export function findElementalReaction(
  first: ReactionElement,
  second: ReactionElement
): ElementalReactionDef | null {
  if (first === second) return null;
  return (
    ELEMENTAL_REACTIONS.find(
      (r) =>
        (r.pair[0] === first && r.pair[1] === second) ||
        (r.pair[0] === second && r.pair[1] === first)
    ) ?? null
  );
}
