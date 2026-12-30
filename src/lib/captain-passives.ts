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
