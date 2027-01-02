import type { Ninja } from './game';

export type CaptainPassive = {
  title: string;
  kanji: string;
  shortDesc: string;
  powerPct: number;
  critPct: number;
  goldPct: number;
  idlePct: number;
  tone: 'gold' | 'chakra' | 'crimson' | 'jade' | 'epic';
};

const BY_PORTRAIT: Record<number, CaptainPassive> = {
  0: { title: 'Volonté Ardente', kanji: '陽', shortDesc: '+7 % puissance · +6 % ryō', powerPct: 7, critPct: 0, goldPct: 6, idlePct: 0, tone: 'gold' },
  1: { title: 'Œil Fulminant', kanji: '電', shortDesc: '+10 % dégâts critiques', powerPct: 4, critPct: 10, goldPct: 0, idlePct: 0, tone: 'chakra' },
  2: { title: 'Soins de Konoha', kanji: '癒', shortDesc: '+12 % récolte idle · +4 % puiss.', powerPct: 4, critPct: 0, goldPct: 5, idlePct: 12, tone: 'jade' },
  3: { title: 'Tactique du Copiste', kanji: '策', shortDesc: '+6 % puiss. · +6 % crit · +6 % idle', powerPct: 6, critPct: 6, goldPct: 0, idlePct: 6, tone: 'chakra' },
  4: { title: 'Vision Claire', kanji: '眼', shortDesc: '+8 % critiques · +10 % idle', powerPct: 3, critPct: 8, goldPct: 0, idlePct: 10, tone: 'jade' },
  5: { title: 'Rempart de Sable', kanji: '盾', shortDesc: '+9 % puissance · +8 % ryō', powerPct: 9, critPct: 0, goldPct: 8, idlePct: 0, tone: 'gold' },
  6: { title: 'Éclat de Lune', kanji: '月', shortDesc: '+10 % puissance · +12 % crit', powerPct: 10, critPct: 12, goldPct: 0, idlePct: 0, tone: 'crimson' },
  7: { title: 'Huit Portes', kanji: '烈', shortDesc: '+12 % critiques · +5 % puiss.', powerPct: 5, critPct: 12, goldPct: 0, idlePct: 0, tone: 'crimson' },
  8: { title: 'Braise Ermite', kanji: '炎', shortDesc: '+11 % ryō · +7 % puiss.', powerPct: 7, critPct: 4, goldPct: 11, idlePct: 0, tone: 'crimson' },
  9: { title: 'Souffle Vital', kanji: '命', shortDesc: '+15 % récolte idle', powerPct: 5, critPct: 0, goldPct: 6, idlePct: 15, tone: 'jade' },
  10: { title: 'Vent Libre', kanji: '疾', shortDesc: '+8 % puiss. · +8 % crit', powerPct: 8, critPct: 8, goldPct: 0, idlePct: 5, tone: 'chakra' },
  11: { title: 'Apex Foudroyant', kanji: '皇', shortDesc: '+13 % puiss. · +14 % crit', powerPct: 13, critPct: 14, goldPct: 6, idlePct: 0, tone: 'epic' },
  12: { title: 'Sage des Flammes', kanji: '仙', shortDesc: '+10 % puiss. · +9 % crit · +8 % idle', powerPct: 10, critPct: 9, goldPct: 0, idlePct: 8, tone: 'crimson' },
  13: { title: 'Force des Cent Sceaux', kanji: '百', shortDesc: '+11 % puiss. · +14 % idle · +6 % ryō', powerPct: 11, critPct: 0, goldPct: 6, idlePct: 14, tone: 'jade' },
  14: { title: 'Éclair Jaune', kanji: '閃', shortDesc: '+15 % puiss. · +16 % crit', powerPct: 15, critPct: 16, goldPct: 8, idlePct: 0, tone: 'gold' },
  15: { title: 'Flamme Céleste', kanji: '極', shortDesc: '+18 % puiss. · +15 % crit', powerPct: 18, critPct: 15, goldPct: 4, idlePct: 0, tone: 'epic' },
  16: { title: 'Grâce du Fondateur', kanji: '木', shortDesc: '+17 % puiss. · +16 % idle · +8 % ryō', powerPct: 17, critPct: 6, goldPct: 8, idlePct: 16, tone: 'jade' },
  17: { title: 'Vortex Dimensionnel', kanji: '虚', shortDesc: '+16 % puiss. · +20 % crit', powerPct: 16, critPct: 20, goldPct: 0, idlePct: 4, tone: 'epic' },
  18: { title: 'Répulsion Divine', kanji: '神', shortDesc: '+20 % puiss. · +14 % crit · +6 % ryō', powerPct: 20, critPct: 14, goldPct: 6, idlePct: 0, tone: 'epic' },
  19: { title: 'Mue du Serpent', kanji: '蛇', shortDesc: '+12 % puiss. · +10 % crit · +12 % idle', powerPct: 12, critPct: 10, goldPct: 0, idlePct: 12, tone: 'jade' },
  20: { title: 'Échec et Mat', kanji: '影', shortDesc: '+8 % puiss. · +14 % crit · +8 % ryō', powerPct: 8, critPct: 14, goldPct: 8, idlePct: 0, tone: 'chakra' },
  21: { title: 'Huitième Porte', kanji: '龍', shortDesc: '+21 % puiss. · +18 % crit', powerPct: 21, critPct: 18, goldPct: 0, idlePct: 0, tone: 'epic' },
  22: { title: 'Marée Vorace', kanji: '鮫', shortDesc: '+13 % puiss. · +10 % crit · +10 % idle', powerPct: 13, critPct: 10, goldPct: 0, idlePct: 10, tone: 'chakra' },
  23: { title: 'Éclat Éphémère', kanji: '爆', shortDesc: '+9 % puiss. · +12 % crit · +10 % ryō', powerPct: 9, critPct: 12, goldPct: 10, idlePct: 0, tone: 'crimson' },
};

const FALLBACK_PASSIVE: CaptainPassive = {
  title: 'Aura de Chef',
  kanji: '将',
  shortDesc: '+5 % puissance d’équipe',
  powerPct: 5,
  critPct: 0,
  goldPct: 0,
  idlePct: 0,
  tone: 'gold',
};

export function getCaptainPassive(captain: Ninja | undefined): CaptainPassive {
  if (!captain) return FALLBACK_PASSIVE;
  return BY_PORTRAIT[captain.portrait] ?? FALLBACK_PASSIVE;
}
