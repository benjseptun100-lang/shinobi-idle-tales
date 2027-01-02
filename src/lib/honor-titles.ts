import type { GameState } from './game';
import { playerLevel } from './rpg';

export const HONOR_TITLE_STORAGE_KEY = 'shinobi-honor-title-v1';

export type HonorTitleCtx = {
  state: GameState;
  unlockedArtifactsCount: number;
  herbsHarvested: number;
  secretsFound: number;
  bossCounters: number;
};

export type HonorTitleDef = {
  id: string;
  label: string;
  kanji: string;
  tone: 'gold' | 'crimson' | 'azure' | 'jade' | 'violet';
  condition: string;
  progress: (ctx: HonorTitleCtx) => { current: number; target: number };
};

export const HONOR_TITLES: HonorTitleDef[] = [
  {
    id: 'genin_prometteur',
    label: 'Genin prometteur',
    kanji: '忍',
    tone: 'gold',
    condition: 'Disponible dès le départ',
    progress: () => ({ current: 1, target: 1 }),
  },
  {
    id: 'eclaireur_vent',
    label: 'Éclaireur du Vent',
    kanji: '風',
    tone: 'jade',
    condition: 'Atteindre l’étape 5',
    progress: ({ state }) => ({ current: state.stage, target: 5 }),
  },
  {
    id: 'chasseur_dore',
    label: 'Lame Agile',
    kanji: '閃',
    tone: 'azure',
    condition: 'Remporter 20 victoires',
    progress: ({ state }) => ({ current: state.wins, target: 20 }),
  },
  {
    id: 'batisseur_village',
    label: 'Pilier de Konoha',
    kanji: '葉',
    tone: 'gold',
    condition: 'Effectuer 15 améliorations',
    progress: ({ state }) => ({ current: state.upgrades, target: 15 }),
  },
  {
    id: 'herboriste_sacre',
    label: 'Maître Botaniste',
    kanji: '薬',
    tone: 'jade',
    condition: 'Récolter 3 plantes médicinales',
    progress: ({ herbsHarvested }) => ({ current: herbsHarvested, target: 3 }),
  },
  {
    id: 'duelliste_ombre',
    label: 'Œil du Contre',
    kanji: '反',
    tone: 'crimson',
    condition: 'Réussir 2 contre-attaques de boss',
    progress: ({ bossCounters }) => ({ current: bossCounters, target: 2 }),
  },
  {
    id: 'garde_reliques',
    label: 'Gardien des Reliques',
    kanji: '宝',
    tone: 'violet',
    condition: 'Activer 2 artefacts du Codex',
    progress: ({ unlockedArtifactsCount }) => ({ current: unlockedArtifactsCount, target: 2 }),
  },
  {
    id: 'detective_secrets',
    label: 'Chercheur d’Ombres',
    kanji: '秘',
    tone: 'violet',
    condition: 'Révéler 2 succès secrets',
    progress: ({ secretsFound }) => ({ current: secretsFound, target: 2 }),
  },
  {
    id: 'commandant_escouade',
    label: 'Commandant d’Élite',
    kanji: '将',
    tone: 'crimson',
    condition: 'Recruter 8 shinobis ou Niv. 6',
    progress: ({ state }) => ({
      current: Math.max(state.ninjas.length, playerLevel(state.rpg.xp)),
      target: 8,
    }),
  },
  {
    id: 'ombre_legendaire',
    label: 'Ombre Légendaire',
    kanji: '影',
    tone: 'gold',
    condition: 'Atteindre l’étape 15 ou 1 prestige',
    progress: ({ state }) => ({
      current: (state.prestige?.ascensions ?? 0) > 0 ? 15 : state.stage,
      target: 15,
    }),
  },
];

export function loadEquippedHonorTitleId(): string {
  try {
    const raw = localStorage.getItem(HONOR_TITLE_STORAGE_KEY);
    if (raw && HONOR_TITLES.some((t) => t.id === raw)) return raw;
  } catch {
    // Ignore storage errors
  }
  return 'genin_prometteur';
}

export function saveEquippedHonorTitleId(id: string): void {
  try {
    localStorage.setItem(HONOR_TITLE_STORAGE_KEY, id);
  } catch {
    // Ignore storage errors
  }
}

export function getHonorTitleById(id: string): HonorTitleDef {
  return HONOR_TITLES.find((t) => t.id === id) ?? HONOR_TITLES[0]!;
}

export function isHonorTitleUnlocked(def: HonorTitleDef, ctx: HonorTitleCtx): boolean {
  const { current, target } = def.progress(ctx);
  return current >= target;
}
