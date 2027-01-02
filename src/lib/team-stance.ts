export const TEAM_STANCE_STORAGE_KEY = 'shinobi-team-stance-v1';

export type TeamStanceId = 'assault' | 'balanced' | 'defense';

export type TeamStanceDef = {
  id: TeamStanceId;
  label: string;
  kanji: string;
  tone: 'crimson' | 'gold' | 'azure';
  shortEffect: string;
  powerPct: number;
  critPct: number;
  goldIdlePct: number;
  chakraIdlePct: number;
};

export const TEAM_STANCES: TeamStanceDef[] = [
  {
    id: 'assault',
    label: 'Assaut',
    kanji: '攻',
    tone: 'crimson',
    shortEffect: '+12 % puiss. · +6 % crit · −8 % ryō/s',
    powerPct: 12,
    critPct: 6,
    goldIdlePct: -8,
    chakraIdlePct: 0,
  },
  {
    id: 'balanced',
    label: 'Équilibre',
    kanji: '衡',
    tone: 'gold',
    shortEffect: '+4 % puiss. · +4 % ryō/s · +4 % chakra/s',
    powerPct: 4,
    critPct: 0,
    goldIdlePct: 4,
    chakraIdlePct: 4,
  },
  {
    id: 'defense',
    label: 'Défense',
    kanji: '守',
    tone: 'azure',
    shortEffect: '+15 % ryō/s · +15 % chakra/s · −5 % puiss.',
    powerPct: -5,
    critPct: 0,
    goldIdlePct: 15,
    chakraIdlePct: 15,
  },
];

export function loadTeamStance(): TeamStanceId {
  try {
    const val = localStorage.getItem(TEAM_STANCE_STORAGE_KEY);
    if (val === 'assault' || val === 'balanced' || val === 'defense') return val;
  } catch {
    // Optional local storage
  }
  return 'balanced';
}

export function saveTeamStance(stance: TeamStanceId): void {
  try {
    localStorage.setItem(TEAM_STANCE_STORAGE_KEY, stance);
  } catch {
    // Optional local storage
  }
}

export function getTeamStanceDef(stance: TeamStanceId): TeamStanceDef {
  return TEAM_STANCES.find((s) => s.id === stance) ?? TEAM_STANCES[1]!;
}
