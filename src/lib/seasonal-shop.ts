export const SEASONAL_SHOP_STORAGE_KEY = 'shinobi-seasonal-shop-v1';

export type SeasonalDecorId =
  | 'default_leaf'
  | 'sakura_banner'
  | 'autumn_torii'
  | 'moon_lanterns'
  | 'winter_pine';

export type SeasonalDecorDef = {
  id: SeasonalDecorId;
  name: string;
  kanji: string;
  season: string;
  description: string;
  accentHex: string;
  bgTint: string;
  currency: 'gold' | 'gems';
  price: number;
};

export const SEASONAL_DECORS: SeasonalDecorDef[] = [
  {
    id: 'default_leaf',
    name: 'Étendard de Konoha',
    kanji: '葉',
    season: 'Classique',
    description: 'Bannière traditionnelle dorée du village caché.',
    accentHex: '#e5b557',
    bgTint: 'rgba(229, 181, 87, 0.10)',
    currency: 'gold',
    price: 0,
  },
  {
    id: 'sakura_banner',
    name: 'Bannière Cerisiers',
    kanji: '桜',
    season: 'Printemps',
    description: 'Tentures rosées et pétales flottants sur l’en-tête du village.',
    accentHex: '#f9a8d4',
    bgTint: 'rgba(244, 114, 182, 0.13)',
    currency: 'gold',
    price: 1800,
  },
  {
    id: 'autumn_torii',
    name: 'Portique d’Érable',
    kanji: '紅葉',
    season: 'Automne',
    description: 'Teintes vermillon et cuivre inspirées des grands torii.',
    accentHex: '#fb923c',
    bgTint: 'rgba(234, 88, 12, 0.14)',
    currency: 'gold',
    price: 3200,
  },
  {
    id: 'moon_lanterns',
    name: 'Lanternes Lunaires',
    kanji: '灯',
    season: 'Festival',
    description: 'Éclat ambré nocturne des veillées estivales.',
    accentHex: '#fde047',
    bgTint: 'rgba(234, 179, 8, 0.13)',
    currency: 'gems',
    price: 120,
  },
  {
    id: 'winter_pine',
    name: 'Pins Givres',
    kanji: '雪',
    season: 'Hiver',
    description: 'Aura glacée azur et argent des cimes enneigées.',
    accentHex: '#7dd3fc',
    bgTint: 'rgba(56, 189, 248, 0.13)',
    currency: 'gems',
    price: 180,
  },
];

export type SeasonalShopState = {
  ownedIds: SeasonalDecorId[];
  equippedId: SeasonalDecorId;
};

export function loadSeasonalShopState(): SeasonalShopState {
  try {
    const raw = localStorage.getItem(SEASONAL_SHOP_STORAGE_KEY);
    if (!raw) return { ownedIds: ['default_leaf'], equippedId: 'default_leaf' };
    const parsed = JSON.parse(raw) as Partial<SeasonalShopState>;
    const valid = new Set(SEASONAL_DECORS.map((d) => d.id));
    const ownedIds: SeasonalDecorId[] = Array.isArray(parsed.ownedIds)
      ? parsed.ownedIds.filter((id): id is SeasonalDecorId => valid.has(id as SeasonalDecorId))
      : ['default_leaf'];
    if (!ownedIds.includes('default_leaf')) ownedIds.unshift('default_leaf');
    const equippedId: SeasonalDecorId =
      parsed.equippedId && ownedIds.includes(parsed.equippedId as SeasonalDecorId)
        ? (parsed.equippedId as SeasonalDecorId)
        : 'default_leaf';
    return { ownedIds, equippedId };
  } catch {
    return { ownedIds: ['default_leaf'], equippedId: 'default_leaf' };
  }
}

export function saveSeasonalShopState(state: SeasonalShopState): void {
  try {
    localStorage.setItem(SEASONAL_SHOP_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function getSeasonalDecorById(id: SeasonalDecorId): SeasonalDecorDef {
  return SEASONAL_DECORS.find((d) => d.id === id) ?? SEASONAL_DECORS[0]!;
}
