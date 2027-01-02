import type { Ninja } from './game';

export type StarTierInfo = {
  stars: number;
  tier: 0 | 1 | 2 | 3 | 4;
  label: string;
};

const BASE_STARS: Record<string, number> = {
  R: 1,
  SR: 2,
  SSR: 3,
  UR: 4,
};

export function getNinjaStarTier(ninja: Pick<Ninja, 'rarity' | 'grade' | 'transcendence'>): StarTierInfo {
  const base = BASE_STARS[ninja.rarity] ?? 1;
  const bonus = (ninja.grade ?? 0) + (ninja.transcendence ?? 0);
  const stars = Math.max(1, Math.min(6, base + bonus));

  if (stars >= 5) {
    return { stars, tier: 4, label: stars === 6 ? 'Aura Mythique' : 'Aura Transcendante' };
  }
  if (stars === 4) {
    return { stars, tier: 3, label: 'Aura Écarlate' };
  }
  if (stars === 3) {
    return { stars, tier: 2, label: 'Aura Dorée' };
  }
  if (stars === 2) {
    return { stars, tier: 1, label: 'Aura Émeraude' };
  }
  return { stars, tier: 0, label: 'Sans aura' };
}
