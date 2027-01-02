export type WeatherId = 'clear' | 'embers' | 'storm' | 'mist' | 'quake';

export type WeatherDef = {
  id: WeatherId;
  label: string;
  kanji: string;
  shortBonus: string;
  boostedElements: string[];
  /** Per-element damage modifier in percentage (positive boosts, negative dampens). */
  elementMods: Partial<Record<string, number>>;
  jutsuPct: number;
  critPct: number;
  goldIdlePct: number;
  chakraIdlePct: number;
};

export const ARENA_WEATHERS: WeatherDef[] = [
  {
    id: 'clear',
    label: 'Ciel Clair',
    kanji: '晴',
    shortBonus: 'Conditions neutres',
    boostedElements: [],
    elementMods: {},
    jutsuPct: 0,
    critPct: 0,
    goldIdlePct: 0,
    chakraIdlePct: 0,
  },
  {
    id: 'embers',
    label: 'Vent de Braises',
    kanji: '炎',
    shortBonus: '+20 % Feu · +10 % Vent · -10 % Terre',
    boostedElements: ['Feu', 'Vent'],
    elementMods: { Feu: 20, Vent: 10, Terre: -10 },
    jutsuPct: 15,
    critPct: 0,
    goldIdlePct: 0,
    chakraIdlePct: 0,
  },
  {
    id: 'storm',
    label: 'Pluie d’Éclairs',
    kanji: '雷',
    shortBonus: '+25 % Foudre · -15 % Feu · +10 % chakra/s',
    boostedElements: ['Foudre'],
    elementMods: { Foudre: 25, Feu: -15 },
    jutsuPct: 15,
    critPct: 0,
    goldIdlePct: 0,
    chakraIdlePct: 10,
  },
  {
    id: 'mist',
    label: 'Brume Épaisse',
    kanji: '霧',
    shortBonus: '+20 % Taijutsu · +10 % Vent · -10 % Feu · +8 % crit',
    boostedElements: ['Taijutsu', 'Vent'],
    elementMods: { Taijutsu: 20, Vent: 10, Feu: -10 },
    jutsuPct: 15,
    critPct: 8,
    goldIdlePct: 0,
    chakraIdlePct: 0,
  },
  {
    id: 'quake',
    label: 'Souffle Tellurique',
    kanji: '岩',
    shortBonus: '+25 % Terre · -10 % Foudre · +12 % ryō/s',
    boostedElements: ['Terre'],
    elementMods: { Terre: 25, Foudre: -10 },
    jutsuPct: 15,
    critPct: 0,
    goldIdlePct: 12,
    chakraIdlePct: 0,
  },
];

/** Returns the weather damage percentage modifier for a given jutsu element. */
export function getWeatherElementMod(weather: WeatherDef, element: string): number {
  return weather.elementMods[element] ?? 0;
}

/** Rotates weather every 2 minutes deterministically across the session. */
export function getCurrentArenaWeather(now = Date.now()): WeatherDef {
  const bucket = Math.floor(now / 120000);
  const idx = Math.abs(bucket) % ARENA_WEATHERS.length;
  return ARENA_WEATHERS[idx];
}

export type DaytimeBand = 'dawn' | 'day' | 'dusk' | 'night';

export function getRealDaytimeBand(date = new Date()): {
  band: DaytimeBand;
  label: string;
  kanji: string;
} {
  const h = date.getHours();
  if (h >= 5 && h < 9) return { band: 'dawn', label: 'Aube', kanji: '暁' };
  if (h >= 9 && h < 17) return { band: 'day', label: 'Jour', kanji: '昼' };
  if (h >= 17 && h < 21) return { band: 'dusk', label: 'Crépuscule', kanji: '夕' };
  return { band: 'night', label: 'Nuit', kanji: '夜' };
}
