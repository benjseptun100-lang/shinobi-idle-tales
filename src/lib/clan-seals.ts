export const CLAN_COSMETICS_KEY = 'shinobi-clan-cosmetics-v1';

export type ClanSealId = 'leaf' | 'flame' | 'moon' | 'thunder' | 'lotus' | 'dragon';
export type SealRingColorId = 'gold' | 'azure' | 'crimson' | 'jade';

export type ClanSealDef = {
  id: ClanSealId;
  label: string;
  kanji: string;
  motto: string;
};

export const CLAN_SEALS: ClanSealDef[] = [
  { id: 'leaf', label: 'Feuille', kanji: '葉', motto: 'Racines & renouveau' },
  { id: 'flame', label: 'Flamme', kanji: '炎', motto: 'Volonté ardente' },
  { id: 'moon', label: 'Lune', kanji: '月', motto: 'Silence des ombres' },
  { id: 'thunder', label: 'Foudre', kanji: '雷', motto: 'Frappe instantanée' },
  { id: 'lotus', label: 'Lotus', kanji: '蓮', motto: 'Pureté & équilibre' },
  { id: 'dragon', label: 'Dragon', kanji: '龍', motto: 'Souveraineté céleste' },
];

export const SEAL_RING_COLORS: { id: SealRingColorId; label: string; css: string }[] = [
  { id: 'gold', label: 'Or', css: 'oklch(0.84 0.16 82)' },
  { id: 'azure', label: 'Azur', css: 'oklch(0.74 0.17 232)' },
  { id: 'crimson', label: 'Vermillon', css: 'oklch(0.68 0.21 26)' },
  { id: 'jade', label: 'Émeraude', css: 'oklch(0.74 0.15 162)' },
];

export type ClanCosmetics = {
  portraitIndex: number | null; // null = default leader portrait
  sealId: ClanSealId;
  ringColor: SealRingColorId;
};

const DEFAULT_COSMETICS: ClanCosmetics = {
  portraitIndex: null,
  sealId: 'leaf',
  ringColor: 'gold',
};

export function loadClanCosmetics(): ClanCosmetics {
  try {
    const raw = localStorage.getItem(CLAN_COSMETICS_KEY);
    if (!raw) return { ...DEFAULT_COSMETICS };
    const parsed = JSON.parse(raw) as Partial<ClanCosmetics>;
    const validSeal = CLAN_SEALS.some((s) => s.id === parsed.sealId) ? parsed.sealId! : 'leaf';
    const validRing = SEAL_RING_COLORS.some((c) => c.id === parsed.ringColor) ? parsed.ringColor! : 'gold';
    const portraitIndex =
      typeof parsed.portraitIndex === 'number' && parsed.portraitIndex >= 0 && parsed.portraitIndex <= 11
        ? Math.floor(parsed.portraitIndex)
        : null;
    return { portraitIndex, sealId: validSeal, ringColor: validRing };
  } catch {
    return { ...DEFAULT_COSMETICS };
  }
}

export function saveClanCosmetics(next: ClanCosmetics): void {
  try {
    localStorage.setItem(CLAN_COSMETICS_KEY, JSON.stringify(next));
  } catch {
    // Optional local persistence
  }
}

export function getClanSealDef(id: ClanSealId): ClanSealDef {
  return CLAN_SEALS.find((s) => s.id === id) ?? CLAN_SEALS[0];
}

export function getSealRingCss(id: SealRingColorId): string {
  return SEAL_RING_COLORS.find((c) => c.id === id)?.css ?? SEAL_RING_COLORS[0].css;
}
