import type { GameState } from './game';

export const PRESTIGE_MIN_STAGE = 15;
export const PRESTIGE_MIN_WINS = 15;
export const PRESTIGE_GOLD_BONUS_PER_SEAL = 25; // +25% ryō per seal
export const PRESTIGE_POWER_BONUS_PER_SEAL = 8; // +8% team power per seal
export const PRESTIGE_RESET_GOLD = 250;

export type RelicId = 'fortune' | 'chrono' | 'blade' | 'lantern';

export type ClanRelicDef = {
  id: RelicId;
  name: string;
  kanji: string;
  maxRank: number;
  baseCost: number;
  effectLabel: (rank: number) => string;
  description: string;
};

export const CLAN_RELICS: ClanRelicDef[] = [
  {
    id: 'fortune',
    name: 'Amulette de Fortune',
    kanji: '財',
    maxRank: 5,
    baseCost: 1,
    effectLabel: (rank) => `+${rank * 15} % ryō`,
    description: 'Augmente les ryō gagnés en combat et sur le butin idle.',
  },
  {
    id: 'chrono',
    name: 'Sceau du Sablier',
    kanji: '時',
    maxRank: 5,
    baseCost: 1,
    effectLabel: (rank) => `+${rank * 20} % butin idle`,
    description: 'Amplifie l’or et le chakra récoltés pendant votre veille.',
  },
  {
    id: 'blade',
    name: 'Lame de l’Ancêtre',
    kanji: '刃',
    maxRank: 5,
    baseCost: 1,
    effectLabel: (rank) => `+${rank * 10} % puissance`,
    description: 'Renforce durablement toute votre escouade active.',
  },
  {
    id: 'lantern',
    name: 'Lanterne du Chakra',
    kanji: '灯',
    maxRank: 5,
    baseCost: 1,
    effectLabel: (rank) => `+${rank * 6} chakra / vict. · +${rank * 8} % ultime`,
    description: 'Recharge le chakra plus vite et amplifie le Rasengan.',
  },
];

export function getRelicRank(
  state: Pick<GameState, 'prestige'>,
  relicId: RelicId
): number {
  return Math.max(0, state.prestige?.relics?.[relicId] ?? 0);
}

export function getRelicUpgradeCost(relic: ClanRelicDef, currentRank: number): number {
  return relic.baseCost + currentRank;
}

export function getAvailableSeals(state: Pick<GameState, 'prestige'>): number {
  const total = Math.max(0, state.prestige?.seals ?? 0);
  const spent = Math.max(0, state.prestige?.spentSeals ?? 0);
  return Math.max(0, total - spent);
}

export function getPrestigeStats(state: Pick<GameState, 'prestige'>) {
  const seals = Math.max(0, state.prestige?.seals ?? 0);
  const spentSeals = Math.max(0, state.prestige?.spentSeals ?? 0);
  const availableSeals = Math.max(0, seals - spentSeals);
  const ascensions = Math.max(0, state.prestige?.ascensions ?? 0);

  const fortuneRank = getRelicRank(state, 'fortune');
  const chronoRank = getRelicRank(state, 'chrono');
  const bladeRank = getRelicRank(state, 'blade');
  const lanternRank = getRelicRank(state, 'lantern');

  const goldBonusPct = seals * PRESTIGE_GOLD_BONUS_PER_SEAL + fortuneRank * 15;
  const powerBonusPct = seals * PRESTIGE_POWER_BONUS_PER_SEAL + bladeRank * 10;
  const idleBonusPct = chronoRank * 20;
  const chakraOnWinBonus = lanternRank * 6;
  const ultimateBonusPct = lanternRank * 8;
  const goldMultiplier = 1 + goldBonusPct / 100;
  const idleMultiplier = 1 + idleBonusPct / 100;

  return {
    seals,
    spentSeals,
    availableSeals,
    ascensions,
    goldBonusPct,
    powerBonusPct,
    idleBonusPct,
    chakraOnWinBonus,
    ultimateBonusPct,
    goldMultiplier,
    idleMultiplier,
  };
}

export function isPrestigeEligible(state: Pick<GameState, 'stage' | 'wins'>): boolean {
  return state.stage >= PRESTIGE_MIN_STAGE || state.wins >= PRESTIGE_MIN_WINS;
}

export function computeProjectedSeals(
  state: Pick<GameState, 'stage' | 'wins' | 'campaign'>
): number {
  if (!isPrestigeEligible(state)) return 0;
  const stagePart = Math.floor(state.stage / 10);
  const campaignPart = Math.floor((state.campaign?.progress ?? 0) / 6);
  const winPart = Math.floor(state.wins / 40);
  return Math.max(1, stagePart + campaignPart + winPart);
}
