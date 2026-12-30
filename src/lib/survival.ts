import { ELEMENT_WEAKNESS, SKILLS, type ElementName, type Ninja } from './game';

export const SURVIVAL_STORAGE_KEY = 'shinobi-survival-v1';

const ELEMENTS: ElementName[] = ['Feu', 'Foudre', 'Terre', 'Vent', 'Taijutsu'];

export type SurvivalProgress = {
  bestWave: number;
  bestMultiplier: number;
  totalClears: number;
  lastPlayedKey: string;
};

export type SurvivalWaveInfo = {
  wave: number;
  enemyName: string;
  kanji: string;
  element: ElementName;
  weakness: ElementName;
  requiredPower: number;
  multiplier: number;
  waveGold: number;
  waveGems: number;
  waveChakra: number;
  isBoss: boolean;
};

const WAVE_TITLES = [
  'Ombre Errante',
  'Garde de Cendre',
  'Éclaireur du Brouillard',
  'Colosse de Jade',
  'Seigneur des Sceaux',
];

export function loadSurvivalProgress(): SurvivalProgress {
  try {
    const raw = localStorage.getItem(SURVIVAL_STORAGE_KEY);
    if (!raw) return { bestWave: 0, bestMultiplier: 1, totalClears: 0, lastPlayedKey: '' };
    const parsed = JSON.parse(raw) as Partial<SurvivalProgress>;
    return {
      bestWave: typeof parsed.bestWave === 'number' && Number.isFinite(parsed.bestWave) ? Math.max(0, Math.floor(parsed.bestWave)) : 0,
      bestMultiplier: typeof parsed.bestMultiplier === 'number' && Number.isFinite(parsed.bestMultiplier) ? Math.max(1, parsed.bestMultiplier) : 1,
      totalClears: typeof parsed.totalClears === 'number' && Number.isFinite(parsed.totalClears) ? Math.max(0, Math.floor(parsed.totalClears)) : 0,
      lastPlayedKey: typeof parsed.lastPlayedKey === 'string' ? parsed.lastPlayedKey : '',
    };
  } catch {
    return { bestWave: 0, bestMultiplier: 1, totalClears: 0, lastPlayedKey: '' };
  }
}

export function saveSurvivalProgress(p: SurvivalProgress): void {
  try {
    localStorage.setItem(SURVIVAL_STORAGE_KEY, JSON.stringify(p));
  } catch {
    // Ignore storage limits
  }
}

export function getSurvivalMultiplier(wave: number): number {
  const w = Math.max(0, wave);
  return Math.round((1 + w * 0.18 + Math.floor(w / 5) * 0.25) * 100) / 100;
}

export function getSurvivalWaveInfo(wave: number): SurvivalWaveInfo {
  const safeWave = Math.max(1, Math.floor(wave));
  const element = ELEMENTS[(safeWave - 1) % ELEMENTS.length] ?? 'Feu';
  const weakness = ELEMENT_WEAKNESS[element];
  const isBoss = safeWave % 5 === 0;
  const requiredPower = Math.round(
    (2600 + safeWave * 1450 + safeWave * safeWave * 240) * (isBoss ? 1.25 : 1)
  );
  const multiplier = getSurvivalMultiplier(safeWave - 1);
  const titleBase = WAVE_TITLES[(safeWave - 1) % WAVE_TITLES.length] ?? 'Shinobi Errant';
  return {
    wave: safeWave,
    enemyName: isBoss ? `BOSS · ${titleBase}` : titleBase,
    kanji: SKILLS[element]?.kanji ?? '炎',
    element,
    weakness,
    requiredPower,
    multiplier,
    waveGold: Math.round((260 + safeWave * 120) * (isBoss ? 2 : 1)),
    waveGems: isBoss ? 18 + Math.floor(safeWave * 1.4) : safeWave % 2 === 0 ? 4 : 2,
    waveChakra: Math.round((18 + safeWave * 7) * (isBoss ? 1.8 : 1)),
    isBoss,
  };
}

export function computeSurvivalWinChance(
  team: Ninja[],
  teamPower: number,
  wave: SurvivalWaveInfo
): { effectivePower: number; weakCount: number; ratio: number; guaranteedWin: boolean } {
  const active = team.slice(0, 4);
  const weakCount = active.filter((n) => n.element === wave.weakness).length;
  const elementMult = 1 + weakCount * 0.12;
  const effectivePower = Math.round(teamPower * elementMult);
  const ratio = effectivePower / Math.max(1, wave.requiredPower);
  return {
    effectivePower,
    weakCount,
    ratio,
    guaranteedWin: ratio >= 1,
  };
}

export function computeSurvivalCashout(wavesCleared: number): {
  waves: number;
  multiplier: number;
  gold: number;
  gems: number;
  chakra: number;
  medals: number;
} {
  const w = Math.max(0, Math.floor(wavesCleared));
  if (w === 0) return { waves: 0, multiplier: 1, gold: 0, gems: 0, chakra: 0, medals: 0 };
  const mult = getSurvivalMultiplier(w);
  let rawGold = 0;
  let rawGems = 0;
  let rawChakra = 0;
  for (let i = 1; i <= w; i++) {
    const info = getSurvivalWaveInfo(i);
    rawGold += info.waveGold;
    rawGems += info.waveGems;
    rawChakra += info.waveChakra;
  }
  return {
    waves: w,
    multiplier: mult,
    gold: Math.round(rawGold * mult),
    gems: Math.round(rawGems * Math.min(2.5, 1 + (mult - 1) * 0.45)),
    chakra: Math.round(rawChakra * mult),
    medals: Math.floor(w / 5),
  };
}
