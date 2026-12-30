import { CAMPAIGN, type CampaignNode, type Ninja } from './game';

export type BattleElement = 'Feu' | 'Foudre' | 'Terre' | 'Vent' | 'Taijutsu';
export type EnemyIntent = 'strike' | 'heavy' | 'guard' | 'ritual' | 'drain';
export type TacticalActionId = 'assaut' | 'jutsu' | 'brise' | 'parade' | 'contre';

export type StrategyOption = {
  id: string;
  label: string;
  hint: string;
  quality: 'optimal' | 'balanced' | 'risky';
  outcome: string;
  bonus: {
    startChakra?: number;
    playerShield?: number;
    enemyHpPct?: number;
    breakShield?: boolean;
    dmgMult?: number;
    critBonus?: number;
  };
};

export type CampaignEncounter = {
  node: CampaignNode;
  enemyName: string;
  enemyTitle: string;
  element: BattleElement;
  weakness: BattleElement;
  kanji: string;
  modifierTitle: string;
  modifierDesc: string;
  briefingPrompt: string;
  strategies: StrategyOption[];
  enemyMaxHp: number;
  enemyAttack: number;
  enemyShield: number;
  maxTurns: number;
  portraitIndex: number;
};

const ELEMENT_CYCLE: BattleElement[] = ['Feu', 'Vent', 'Terre', 'Foudre', 'Taijutsu'];

const ELEMENT_WEAKNESS: Record<BattleElement, BattleElement> = {
  Feu: 'Vent',
  Vent: 'Foudre',
  Foudre: 'Terre',
  Terre: 'Feu',
  Taijutsu: 'Vent',
};

const ELEMENT_KANJI: Record<BattleElement, string> = {
  Feu: '炎',
  Foudre: '雷',
  Terre: '岩',
  Vent: '風',
  Taijutsu: '拳',
};

const ENEMY_TITLES = [
  'Éclaireur embusqué',
  'Gardien des berges',
  'Lame silencieuse',
  'Moine scelleur',
  'Colosse blindé',
  'Sentinelle spectrale',
  'Maître de la foudre',
  'Illusionniste de brume',
  'Chasseur d’échos',
  'Seigneur des écailles',
  'Gardien du portail',
  'Spadassin errant',
  'Oracle du puits',
  'Chevalier déchu',
  'Ombre masquée',
  'Pyromancien cendré',
  'Guetteur des corbeaux',
  'Forgeron martial',
  'Duelliste astral',
  'Chasseresse écarlate',
  'Nomade de sel',
  'Prêtre des abysses',
  'Marcheur nocturne',
  'Tisseur de mirages',
  'Général d’argile',
  'Héraut des cendres',
  'Rôdeur du brouillard',
  'Briseur d’acier',
  'Souverain pétrifié',
  'Matriarche éternelle',
];

const MODIFIERS: Array<{ title: string; desc: string }> = [
  { title: 'Bourrasque tranchante', desc: 'Le vent accélère le chakra : +10 chakra par assaut.' },
  { title: 'Courant vif', desc: 'Les techniques élémentaires infligent +15 % de dégâts.' },
  { title: 'Voile d’ombre', desc: 'L’ennemi débute avec un bouclier de chakra actif.' },
  { title: 'Mousse apaisante', desc: 'La parade régénère encore plus de chakra (+15).' },
  { title: 'Armure de fer', desc: 'Boss lourdement protégé — brisez sa garde en priorité.' },
  { title: 'Lanternes spectrales', desc: 'Les attaques lourdes télégraphiées punissent les imprudents.' },
  { title: 'Orage statique', desc: 'Les contres réussis déclenchent un choc critique immédiat.' },
  { title: 'Mirage persistant', desc: 'Surveillez les rituels ennemis et interrompez-les vite.' },
  { title: 'Échos trompeurs', desc: 'Alterner défense et offensive maximise votre survie.' },
  { title: 'Sceau du serpent', desc: 'Boss venimeux — économisez un Jutsu pour son rituel.' },
];

const BRIEFING_TEMPLATES: Array<{
  prompt: (node: CampaignNode, weak: BattleElement) => string;
  options: (node: CampaignNode, weak: BattleElement, el: BattleElement) => StrategyOption[];
}> = [
  {
    prompt: (node, weak) =>
      `Devant ${node.name}, des éclaireurs préparent une embuscade derrière un mince écran de chakra. Quelle approche privilégiez-vous ?`,
    options: (_, weak) => [
      {
        id: 'flank',
        label: 'Contourner et frapper au point faible',
        hint: `Exploiter l’affinité ${weak}`,
        quality: 'optimal',
        outcome: `Bonne lecture ! Votre équipe surprend la garde et gagne +25 % de dégâts (${weak} exploité).`,
        bonus: { dmgMult: 1.25, startChakra: 20 },
      },
      {
        id: 'hold',
        label: 'Avancer en formation défensive',
        hint: 'Privilégier la sécurité',
        quality: 'balanced',
        outcome: 'Approche prudente : vous débutez avec un bouclier de chakra protecteur.',
        bonus: { playerShield: 45 },
      },
      {
        id: 'charge',
        label: 'Charger frontalement sans préparation',
        hint: 'Pari risqué',
        quality: 'risky',
        outcome: 'L’ennemi vous repère trop tôt : +10 % de dégâts bruts, mais sans bonus défensif.',
        bonus: { dmgMult: 1.1 },
      },
    ],
  },
  {
    prompt: (node) =>
      `${node.name} est saturé d’un sceau protecteur qui absorbe les frappes ordinaires. Comment ouvrir la brèche ?`,
    options: () => [
      {
        id: 'shatter',
        label: 'Concentrer un sceau de rupture dès l’ouverture',
        hint: 'Briser la barrière ennemie',
        quality: 'optimal',
        outcome: 'Excellente analyse ! Le bouclier ennemi vole en éclats avant même le premier tour.',
        bonus: { breakShield: true, enemyHpPct: 0.1 },
      },
      {
        id: 'meditate',
        label: 'Canaliser du chakra avant l’engagement',
        hint: 'Accumuler de l’énergie',
        quality: 'balanced',
        outcome: 'Vous entrez dans le duel avec +45 chakra prêt pour un Jutsu immédiat.',
        bonus: { startChakra: 45 },
      },
      {
        id: 'wait',
        label: 'Attendre que la barrière faiblisse seule',
        hint: 'Économiser ses forces',
        quality: 'risky',
        outcome: 'La barrière tient bon, mais vous gagnez une légère garde initiale.',
        bonus: { playerShield: 25 },
      },
    ],
  },
  {
    prompt: (node) =>
      `L’adversaire de ${node.name} prépare des frappes lourdes rythmées et laisse une faille juste après l’élan. Votre plan ?`,
    options: () => [
      {
        id: 'counter',
        label: 'Guetter la frappe et préparer un contre',
        hint: 'Miser sur le timing',
        quality: 'optimal',
        outcome: 'Parfait ! Vos sens affûtés augmentent nettement les coups critiques et votre chakra initial.',
        bonus: { critBonus: 0.22, startChakra: 25 },
      },
      {
        id: 'brace',
        label: 'Renforcer la ligne avant par un rempart',
        hint: 'Encaisser puis riposter',
        quality: 'balanced',
        outcome: 'Vos ninjas lèvent une barrière solide pour amortir le premier assaut.',
        bonus: { playerShield: 60 },
      },
      {
        id: 'rush',
        label: 'Lancer toutes les lames en espérant finir vite',
        hint: 'Pression maximale',
        quality: 'risky',
        outcome: 'Assaut audacieux : légère avance de dégâts mais aucune protection.',
        bonus: { enemyHpPct: 0.08 },
      },
    ],
  },
  {
    prompt: (node) =>
      `Une illusion brouille la vue dans ${node.name}. Les vrais signaux de chakra ne scintillent qu’un instant. Que décidez-vous ?`,
    options: () => [
      {
        id: 'dispel',
        label: 'Dissiper le brouillard par une onde de chakra',
        hint: 'Identifier la vraie cible',
        quality: 'optimal',
        outcome: 'Brillant ! Le mirage s’effondre : l’ennemi perd 12 % de PV et vous gagnez +20 % de dégâts.',
        bonus: { enemyHpPct: 0.12, dmgMult: 1.2 },
      },
      {
        id: 'track',
        label: 'Suivre le bruit des pas dans la brume',
        hint: 'Lecture défensive',
        quality: 'balanced',
        outcome: 'Vous évitez le piège et sécurisez un bouclier initial ainsi que du chakra.',
        bonus: { playerShield: 35, startChakra: 20 },
      },
      {
        id: 'strike-blind',
        label: 'Frapper au hasard pour tester les silhouettes',
        hint: 'Tactique aléatoire',
        quality: 'risky',
        outcome: 'La plupart des coups traversent un clone, mais vous chauffez le chakra.',
        bonus: { startChakra: 15 },
      },
    ],
  },
  {
    prompt: (node, weak) =>
      `Le gardien de ${node.name} puise son pouvoir dans la résonance du lieu. Quelle faiblesse exploitez-vous ?`,
    options: (_, weak, el) => [
      {
        id: 'resonance',
        label: `Inverser le flux grâce au ${weak}`,
        hint: `Contrer directement le ${el}`,
        quality: 'optimal',
        outcome: `Coup de maître ! Le flux ${el} se retourne contre le gardien : +25 % dégâts et barrière brisée.`,
        bonus: { dmgMult: 1.25, breakShield: true },
      },
      {
        id: 'seal',
        label: 'Poser un sceau d’équilibre avant le choc',
        hint: 'Régularité et contrôle',
        quality: 'balanced',
        outcome: 'Votre formation reste stable avec un bouclier et +25 chakra.',
        bonus: { playerShield: 40, startChakra: 25 },
      },
      {
        id: 'duel',
        label: 'Provoquer un duel direct à découvert',
        hint: 'Pari d’orgueil',
        quality: 'risky',
        outcome: 'Le gardien apprécie le geste mais garde sa défense intacte.',
        bonus: { critBonus: 0.1 },
      },
    ],
  },
];

export function buildCampaignEncounter(node: CampaignNode): CampaignEncounter {
  const idx = node.id - 1;
  const element: BattleElement =
    node.challenge?.type === 'element'
      ? (ELEMENT_WEAKNESS[node.challenge.element as BattleElement] ?? ELEMENT_CYCLE[idx % ELEMENT_CYCLE.length])
      : ELEMENT_CYCLE[idx % ELEMENT_CYCLE.length];

  const weakness: BattleElement =
    node.challenge?.type === 'element'
      ? (node.challenge.element as BattleElement)
      : ELEMENT_WEAKNESS[element];

  const modifier = MODIFIERS[idx % MODIFIERS.length];
  const template = BRIEFING_TEMPLATES[idx % BRIEFING_TEMPLATES.length];

  // Rotate options deterministically so the optimal answer isn't always first!
  const rawOptions = template.options(node, weakness, element);
  const shift = (node.id * 2) % rawOptions.length;
  const strategies = rawOptions.map((_, i) => rawOptions[(i + shift) % rawOptions.length]);

  const scalePower = Math.max(1000, node.need);
  const enemyMaxHp = Math.round(scalePower * (node.boss ? 0.85 : 0.56));
  const enemyAttack = Math.round((node.boss ? 28 : 20) + node.chapter * 4.5 + (node.id % 5) * 1.5);
  const enemyShield = node.boss
    ? Math.round(enemyMaxHp * 0.28)
    : idx % 2 === 1
      ? Math.round(enemyMaxHp * 0.18)
      : 0;

  return {
    node,
    enemyName: node.name,
    enemyTitle: ENEMY_TITLES[idx % ENEMY_TITLES.length],
    element,
    weakness,
    kanji: ELEMENT_KANJI[element],
    modifierTitle: modifier.title,
    modifierDesc: modifier.desc,
    briefingPrompt: template.prompt(node, weakness),
    strategies,
    enemyMaxHp,
    enemyAttack,
    enemyShield,
    maxTurns: node.boss ? 12 : 9,
    portraitIndex: (idx * 3 + 5) % 12,
  };
}

export function getNextEnemyIntent(
  encounter: CampaignEncounter,
  turn: number,
  enemyShield: number,
  phase2: boolean
): EnemyIntent {
  if (encounter.node.boss && turn % 4 === 0) return 'ritual';
  if (phase2 && turn % 3 === 0) return 'heavy';
  if (enemyShield === 0 && turn % 5 === 3) return 'guard';
  if (turn % 3 === 2) return 'heavy';
  if (turn % 4 === 3) return 'drain';
  return 'strike';
}

export function intentMeta(intent: EnemyIntent): {
  label: string;
  advice: string;
  tone: 'danger' | 'warn' | 'guard' | 'ritual' | 'drain';
} {
  switch (intent) {
    case 'heavy':
      return { label: 'Frappe lourde', advice: 'Contre ou Parade recommandés', tone: 'danger' };
    case 'guard':
      return { label: 'Sceau défensif', advice: 'Préparez Brise-Sceau', tone: 'guard' };
    case 'ritual':
      return { label: 'Rituel interdit', advice: 'Interrompez avec Jutsu ou Brise-Sceau !', tone: 'ritual' };
    case 'drain':
      return { label: 'Siphon de chakra', advice: 'Frappez fort ou Contrez', tone: 'drain' };
    default:
      return { label: 'Assaut rapide', advice: 'Attaquez ou Contrez', tone: 'warn' };
  }
}

export function teamMatchesWeakness(team: Ninja[], weakness: BattleElement): boolean {
  return team.some((n) => n.element === weakness);
}

export function getCampaignProgressNode(nodeId: number): CampaignNode | undefined {
  return CAMPAIGN.find((n) => n.id === nodeId);
}
