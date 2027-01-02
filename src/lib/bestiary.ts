export type EnemyKind = "renegade" | "shadow" | "boss" | "golden";

export interface BestiaryEntryDef {
  id: EnemyKind;
  name: string;
  kanji: string;
  rank: string;
  elementHint: string;
  habitat: string;
  lore: string;
  milestones: [number, number, number];
  bonusPctPerTier: number;
}

export const BESTIARY_ENTRIES: BestiaryEntryDef[] = [
  {
    id: "renegade",
    name: "Shinobi Renégat",
    kanji: "叛忍",
    rank: "Rang C",
    elementHint: "Vent · Taijutsu",
    habitat: "Sentiers & clairières de Konoha",
    lore: "Déserteur furtif qui tend des embuscades aux caravanes. Chaque affrontement affine les réflexes de l’escouade.",
    milestones: [5, 20, 50],
    bonusPctPerTier: 2,
  },
  {
    id: "shadow",
    name: "Assassin de l’Ombre",
    kanji: "影刺",
    rank: "Rang B",
    elementHint: "Foudre · Feu",
    habitat: "Ponts brumeux & gorges sombres",
    lore: "Spécialiste des attaques nocturnes aux lames imprégnées de chakra. Étudier sa garde réduit ses ouvertures.",
    milestones: [5, 20, 50],
    bonusPctPerTier: 3,
  },
  {
    id: "boss",
    name: "Commandant de Chapitre",
    kanji: "将軍",
    rank: "Rang S",
    elementHint: "Terre · Feu",
    habitat: "Sanctuaires & sommets fortifiés",
    lore: "Garde du sceau à la fin de chaque chapitre. Sa chute élève durablement la puissance collective du clan.",
    milestones: [2, 8, 20],
    bonusPctPerTier: 5,
  },
  {
    id: "golden",
    name: "Éclaireur Doré",
    kanji: "金狐",
    rank: "Rare",
    elementHint: "Tous éléments",
    habitat: "Rencontres fugaces de route",
    lore: "Porteur d’un coffre scellé recouvert de feuilles d’or. Vaincre ce fugitif renforce l’instinct de chasse.",
    milestones: [1, 5, 15],
    bonusPctPerTier: 4,
  },
];

export type BestiaryKills = Record<EnemyKind, number>;

export const BESTIARY_STORAGE_KEY = "shinobi-bestiary-v1";

export const EMPTY_BESTIARY: BestiaryKills = {
  renegade: 0,
  shadow: 0,
  boss: 0,
  golden: 0,
};

export function loadBestiary(): BestiaryKills {
  if (typeof window === "undefined") return { ...EMPTY_BESTIARY };
  try {
    const raw = window.localStorage.getItem(BESTIARY_STORAGE_KEY);
    if (!raw) return { ...EMPTY_BESTIARY };
    const parsed = JSON.parse(raw) as Partial<Record<EnemyKind, unknown>>;
    return {
      renegade: sanitizeCount(parsed.renegade),
      shadow: sanitizeCount(parsed.shadow),
      boss: sanitizeCount(parsed.boss),
      golden: sanitizeCount(parsed.golden),
    };
  } catch {
    return { ...EMPTY_BESTIARY };
  }
}

function sanitizeCount(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.floor(n);
}

export function saveBestiary(kills: BestiaryKills): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BESTIARY_STORAGE_KEY, JSON.stringify(kills));
  } catch {
    /* ignore quota errors */
  }
}

export function classifyEnemyForStage(stage: number): EnemyKind {
  if (stage > 0 && stage % 10 === 0) return "boss";
  if (stage > 0 && stage % 7 === 0) return "golden";
  if (stage > 0 && stage % 2 === 0) return "shadow";
  return "renegade";
}

export function recordBestiaryKill(kills: BestiaryKills, kind: EnemyKind): {
  next: BestiaryKills;
  newTierUnlocked: { entry: BestiaryEntryDef; tier: number; bonusPct: number } | null;
} {
  const prevCount = kills[kind] ?? 0;
  const nextCount = prevCount + 1;
  const next: BestiaryKills = { ...kills, [kind]: nextCount };
  const entry = BESTIARY_ENTRIES.find((e) => e.id === kind);
  let newTierUnlocked: { entry: BestiaryEntryDef; tier: number; bonusPct: number } | null = null;
  if (entry) {
    const prevTier = countUnlockedTiers(prevCount, entry.milestones);
    const nextTier = countUnlockedTiers(nextCount, entry.milestones);
    if (nextTier > prevTier) {
      newTierUnlocked = { entry, tier: nextTier, bonusPct: entry.bonusPctPerTier };
    }
  }
  return { next, newTierUnlocked };
}

export function countUnlockedTiers(count: number, milestones: [number, number, number]): number {
  let tiers = 0;
  for (const m of milestones) {
    if (count >= m) tiers += 1;
  }
  return tiers;
}

export function computeBestiaryBonusPct(kills: BestiaryKills): number {
  let total = 0;
  for (const entry of BESTIARY_ENTRIES) {
    total += countUnlockedTiers(kills[entry.id] ?? 0, entry.milestones) * entry.bonusPctPerTier;
  }
  return total;
}

export function getBestiaryTotalKills(kills: BestiaryKills): number {
  return (kills.renegade ?? 0) + (kills.shadow ?? 0) + (kills.boss ?? 0) + (kills.golden ?? 0);
}
