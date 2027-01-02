export const SECRET_ACH_STORAGE_KEY = 'shinobi-secret-ach-v1';

export type SecretAchContext = {
  maxCombo: number;
  wins: number;
  stage: number;
  summons: number;
  urCount: number;
  forgeTotalRank: number;
  doctrineTotalRank: number;
  stanceSwitched: boolean;
};

export type SecretAchDef = {
  id: string;
  title: string;
  kanji: string;
  hint: string;
  requirement: string;
  gems: number;
  check: (ctx: SecretAchContext) => boolean;
};

export const SECRET_ACHIEVEMENTS: SecretAchDef[] = [
  {
    id: 'combo_fury',
    title: 'Tempête Ininterrompue',
    kanji: '嵐',
    hint: 'Frappez sans laisser au vent le temps de retomber…',
    requirement: 'Atteindre un combo de 15 coups en arène',
    gems: 60,
    check: (ctx) => ctx.maxCombo >= 15,
  },
  {
    id: 'first_ur',
    title: 'Éclat Céleste',
    kanji: '極',
    hint: 'Un astre rarissime sommeille dans les sanctuaires.',
    requirement: 'Recruter au moins 1 shinobi UR',
    gems: 90,
    check: (ctx) => ctx.urCount >= 1,
  },
  {
    id: 'tactician_shift',
    title: 'Souplesse du Stratège',
    kanji: '変',
    hint: 'L’eau épouse la forme du champ de bataille.',
    requirement: 'Changer de posture tactique d’équipe',
    gems: 40,
    check: (ctx) => ctx.stanceSwitched,
  },
  {
    id: 'forge_artisan',
    title: 'Souffle du Forgeron',
    kanji: '鍛',
    hint: 'Deux lames réunies n’en forgent qu’une plus pure.',
    requirement: 'Cumuler 3 rangs de fusion à la Forge',
    gems: 75,
    check: (ctx) => ctx.forgeTotalRank >= 3,
  },
  {
    id: 'doctrine_scholar',
    title: 'Sceau des Anciens',
    kanji: '策',
    hint: 'La sagesse du village forge les victoires futures.',
    requirement: 'Élever 3 rangs de doctrines tactiques',
    gems: 70,
    check: (ctx) => ctx.doctrineTotalRank >= 3,
  },
  {
    id: 'horizon_walker',
    title: 'Marcheur d’Horizons',
    kanji: '旅',
    hint: 'Les sentiers lointains s’ouvrent aux persévérants.',
    requirement: 'Atteindre l’étape 15 de l’aventure',
    gems: 80,
    check: (ctx) => ctx.stage >= 15,
  },
  {
    id: 'dojo_veteran',
    title: 'Lame Éprouvée',
    kanji: '勝',
    hint: 'L’acier ne brille qu’après de nombreux duels.',
    requirement: 'Remporter 25 victoires au total',
    gems: 65,
    check: (ctx) => ctx.wins >= 25,
  },
  {
    id: 'shrine_devotee',
    title: 'Murmure des Sanctuaires',
    kanji: '祈',
    hint: 'Les parchemins répondent à qui les appelle souvent.',
    requirement: 'Réaliser 5 invocations ou plus',
    gems: 50,
    check: (ctx) => ctx.summons >= 5,
  },
];

export type SecretAchState = {
  claimedIds: string[];
  stanceSwitched: boolean;
};

export function loadSecretAchState(): SecretAchState {
  try {
    const raw = localStorage.getItem(SECRET_ACH_STORAGE_KEY);
    if (!raw) return { claimedIds: [], stanceSwitched: false };
    const parsed = JSON.parse(raw) as Partial<SecretAchState>;
    return {
      claimedIds: Array.isArray(parsed.claimedIds)
        ? parsed.claimedIds.filter((id): id is string => typeof id === 'string')
        : [],
      stanceSwitched: Boolean(parsed.stanceSwitched),
    };
  } catch {
    return { claimedIds: [], stanceSwitched: false };
  }
}

export function saveSecretAchState(state: SecretAchState): void {
  try {
    localStorage.setItem(SECRET_ACH_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Optional local storage
  }
}

export function countReadySecretAchievements(
  ctx: SecretAchContext,
  state: SecretAchState
): number {
  return SECRET_ACHIEVEMENTS.filter(
    (a) => !state.claimedIds.includes(a.id) && a.check(ctx)
  ).length;
}
