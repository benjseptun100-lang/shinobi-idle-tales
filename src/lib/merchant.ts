export const MERCHANT_STORAGE_KEY = 'shinobi-merchant-v1';

export type MerchantReward = {
  gold?: number;
  gems?: number;
  chakra?: number;
  items?: {
    potion?: number;
    scroll?: number;
    rareScroll?: number;
    medal?: number;
  };
  gearId?: string;
};

export type MerchantOffer = {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  currency: 'gold' | 'gems';
  price: number;
  originalPrice: number;
  reward: MerchantReward;
  tone: 'gold' | 'chakra' | 'epic' | 'jade';
  kanji: string;
};

export type MerchantState = {
  dayKey: string;
  purchasedIds: string[];
};

export function todayMerchantKey(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

const OFFER_POOL: MerchantOffer[] = [
  {
    id: 'm_rare_scroll',
    title: 'Parchemin rare scellé',
    subtitle: '+1 parchemin rare (+750 XP, +120 chakra, +1 médaille)',
    badge: '−30 %',
    currency: 'gold',
    price: 1750,
    originalPrice: 2500,
    reward: { items: { rareScroll: 1 } },
    tone: 'epic',
    kanji: '秘',
  },
  {
    id: 'm_medal_bundle',
    title: 'Lot de médailles d’éveil',
    subtitle: '+3 médailles pour l’éveil SR→SSR→UR',
    badge: '−25 %',
    currency: 'gold',
    price: 2100,
    originalPrice: 2800,
    reward: { items: { medal: 3 } },
    tone: 'gold',
    kanji: '章',
  },
  {
    id: 'm_chakra_pack',
    title: 'Coffre d’élixir chakra',
    subtitle: '+2 potions de chakra & +150 chakra direct',
    badge: '−35 %',
    currency: 'gold',
    price: 980,
    originalPrice: 1500,
    reward: { chakra: 150, items: { potion: 2 } },
    tone: 'chakra',
    kanji: '気',
  },
  {
    id: 'm_wisdom_pack',
    title: 'Tome de sagesse',
    subtitle: '+3 parchemins de sagesse prêts à fusionner',
    badge: '−25 %',
    currency: 'gold',
    price: 1350,
    originalPrice: 1800,
    reward: { items: { scroll: 3 } },
    tone: 'jade',
    kanji: '知',
  },
  {
    id: 'm_katana_deal',
    title: 'Katana du vent (solde)',
    subtitle: 'Pièce Rare idéale pour fusionner vers +5',
    badge: '−30 %',
    currency: 'gold',
    price: 1260,
    originalPrice: 1800,
    reward: { gearId: 'katana' },
    tone: 'chakra',
    kanji: '刀',
  },
  {
    id: 'm_scroll_gear',
    title: 'Parchemin du chakra (solde)',
    subtitle: 'Artefact Rare pour compléter le Set des Vents',
    badge: '−30 %',
    currency: 'gold',
    price: 1050,
    originalPrice: 1500,
    reward: { gearId: 'scroll' },
    tone: 'jade',
    kanji: '巻',
  },
  {
    id: 'm_gem_pouch',
    title: 'Bourse de gemmes nomade',
    subtitle: '+90 gemmes pour les sanctuaires d’invocation',
    badge: 'OFFRE',
    currency: 'gold',
    price: 2600,
    originalPrice: 3600,
    reward: { gems: 90 },
    tone: 'gold',
    kanji: '玉',
  },
  {
    id: 'm_epic_bundle',
    title: 'Reliquaire du colporteur',
    subtitle: '+2 parchemins rares · +4 médailles d’éveil',
    badge: '−35 %',
    currency: 'gems',
    price: 160,
    originalPrice: 250,
    reward: { items: { rareScroll: 2, medal: 4 } },
    tone: 'epic',
    kanji: '宝',
  },
];

function hashDay(dayKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dayKey.length; i++) {
    h ^= dayKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getDailyMerchantOffers(dayKey = todayMerchantKey()): MerchantOffer[] {
  const seed = hashDay(dayKey);
  const picked: MerchantOffer[] = [];
  const pool = [...OFFER_POOL];
  for (let i = 0; i < 4 && pool.length > 0; i++) {
    const idx = (seed + i * 3 + i * i) % pool.length;
    const item = pool.splice(idx, 1)[0];
    if (item) picked.push(item);
  }
  return picked;
}

export function getMerchantOfferById(id: string): MerchantOffer | undefined {
  return OFFER_POOL.find((o) => o.id === id);
}

export function loadMerchantState(now = Date.now()): MerchantState {
  const key = todayMerchantKey(now);
  try {
    const raw = localStorage.getItem(MERCHANT_STORAGE_KEY);
    if (!raw) return { dayKey: key, purchasedIds: [] };
    const parsed = JSON.parse(raw) as Partial<MerchantState>;
    if (parsed.dayKey !== key) {
      return { dayKey: key, purchasedIds: [] };
    }
    return {
      dayKey: key,
      purchasedIds: Array.isArray(parsed.purchasedIds)
        ? parsed.purchasedIds.filter((v): v is string => typeof v === 'string')
        : [],
    };
  } catch {
    return { dayKey: key, purchasedIds: [] };
  }
}

export function saveMerchantState(state: MerchantState): void {
  try {
    localStorage.setItem(MERCHANT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage issues
  }
}

export function msUntilNextMerchantRefresh(now = Date.now()): number {
  const d = new Date(now);
  const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0);
  return Math.max(0, next - now);
}

export function formatMerchantCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
}
