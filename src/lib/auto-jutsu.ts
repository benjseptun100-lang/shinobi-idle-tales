import type { ElementName } from './game';
import { SKILLS } from './game';

export const AUTO_JUTSU_STORAGE_KEY = 'shinobi-auto-jutsu-v1';

export type AutoJutsuMode = 'weakness' | 'power' | 'economy';

export type AutoJutsuConfig = {
  enabled: boolean;
  mode: AutoJutsuMode;
  priority: ElementName[];
};

const DEFAULT_PRIORITY: ElementName[] = ['Feu', 'Foudre', 'Terre', 'Vent', 'Taijutsu'];

export function defaultAutoJutsuConfig(): AutoJutsuConfig {
  return {
    enabled: false,
    mode: 'weakness',
    priority: [...DEFAULT_PRIORITY],
  };
}

export function loadAutoJutsuConfig(): AutoJutsuConfig {
  try {
    const raw = localStorage.getItem(AUTO_JUTSU_STORAGE_KEY);
    if (!raw) return defaultAutoJutsuConfig();
    const parsed = JSON.parse(raw) as Partial<AutoJutsuConfig>;
    const mode: AutoJutsuMode =
      parsed.mode === 'power' || parsed.mode === 'economy' ? parsed.mode : 'weakness';
    const validSet = new Set<ElementName>(DEFAULT_PRIORITY);
    const priority: ElementName[] = Array.isArray(parsed.priority)
      ? Array.from(new Set(parsed.priority.filter((e): e is ElementName => validSet.has(e as ElementName))))
      : [];
    for (const el of DEFAULT_PRIORITY) {
      if (!priority.includes(el)) priority.push(el);
    }
    return {
      enabled: Boolean(parsed.enabled),
      mode,
      priority,
    };
  } catch {
    return defaultAutoJutsuConfig();
  }
}

export function saveAutoJutsuConfig(config: AutoJutsuConfig): void {
  try {
    localStorage.setItem(AUTO_JUTSU_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage issues
  }
}

export function promoteJutsuElement(config: AutoJutsuConfig, element: ElementName): AutoJutsuConfig {
  const next = [element, ...config.priority.filter((e) => e !== element)];
  return { ...config, priority: next };
}

export function pickAutoJutsu(
  unlockedElements: string[],
  chakra: number,
  enemyWeakness: ElementName,
  config: AutoJutsuConfig
): ElementName | null {
  if (!config.enabled) return null;
  const affordable = unlockedElements.filter((el): el is ElementName => {
    const def = SKILLS[el];
    return Boolean(def && chakra >= def.cost);
  });
  if (affordable.length === 0) return null;

  if (config.mode === 'weakness' && affordable.includes(enemyWeakness)) {
    return enemyWeakness;
  }
  if (config.mode === 'power') {
    return [...affordable].sort((a, b) => (SKILLS[b]?.mult ?? 0) - (SKILLS[a]?.mult ?? 0))[0] ?? null;
  }
  if (config.mode === 'economy') {
    return [...affordable].sort((a, b) => (SKILLS[a]?.cost ?? 99) - (SKILLS[b]?.cost ?? 99))[0] ?? null;
  }
  // Fall back to user's manual priority ordering
  return [...affordable].sort(
    (a, b) => config.priority.indexOf(a) - config.priority.indexOf(b)
  )[0] ?? null;
}

export const AUTO_JUTSU_MODE_LABEL: Record<AutoJutsuMode, string> = {
  weakness: 'Faiblesse',
  power: 'Puissance',
  economy: 'Économie',
};
