const FAVORITES_KEY = 'shinobi-favorites-v1';

export type FavoriteStore = {
  ninjaIds: number[];
  itemIds: string[];
};

const EMPTY_FAVORITES: FavoriteStore = { ninjaIds: [], itemIds: [] };

export function loadFavorites(): FavoriteStore {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return { ninjaIds: [], itemIds: [] };
    const parsed = JSON.parse(raw) as Partial<FavoriteStore>;
    const ninjaIds = Array.isArray(parsed.ninjaIds)
      ? parsed.ninjaIds.filter((id): id is number => typeof id === 'number' && Number.isFinite(id))
      : [];
    const itemIds = Array.isArray(parsed.itemIds)
      ? parsed.itemIds.filter((id): id is string => typeof id === 'string')
      : [];
    return { ninjaIds, itemIds };
  } catch {
    return { ...EMPTY_FAVORITES };
  }
}

export function saveFavorites(store: FavoriteStore): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(store));
  } catch {
    // Optional local persistence
  }
}

export function toggleFavoriteNinja(id: number): number[] {
  const store = loadFavorites();
  const exists = store.ninjaIds.includes(id);
  const ninjaIds = exists ? store.ninjaIds.filter((x) => x !== id) : [...store.ninjaIds, id];
  saveFavorites({ ...store, ninjaIds });
  return ninjaIds;
}

export function toggleFavoriteItem(id: string): string[] {
  const store = loadFavorites();
  const exists = store.itemIds.includes(id);
  const itemIds = exists ? store.itemIds.filter((x) => x !== id) : [...store.itemIds, id];
  saveFavorites({ ...store, itemIds });
  return itemIds;
}
