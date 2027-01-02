import type { LeaderboardRow } from './cloud-sync';

export const MAX_DAILY_PVP_ATTEMPTS = 5;
const STORAGE_KEY = 'shinobi-pvp-arena-v1';

export type PvpLeagueId = 'genin' | 'chunin' | 'jonin' | 'anbu' | 'kage';

export type PvpLeagueDef = {
  id: PvpLeagueId;
  name: string;
  kanji: string;
  minScore: number;
  tone: 'jade' | 'chakra' | 'gold' | 'crimson' | 'epic';
  gold: number;
  gems: number;
  medals: number;
  scrolls: number;
  rareScrolls: number;
};

export const PVP_LEAGUES: PvpLeagueDef[] = [
  { id: 'genin', name: 'Genin', kanji: '下', minScore: 1000, tone: 'jade', gold: 1500, gems: 40, medals: 1, scrolls: 0, rareScrolls: 0 },
  { id: 'chunin', name: 'Chûnin', kanji: '中', minScore: 1120, tone: 'chakra', gold: 3000, gems: 80, medals: 2, scrolls: 0, rareScrolls: 0 },
  { id: 'jonin', name: 'Jônin', kanji: '上', minScore: 1280, tone: 'gold', gold: 6000, gems: 140, medals: 4, scrolls: 1, rareScrolls: 0 },
  { id: 'anbu', name: 'ANBU', kanji: '暗', minScore: 1460, tone: 'crimson', gold: 10000, gems: 220, medals: 6, scrolls: 0, rareScrolls: 1 },
  { id: 'kage', name: 'Kage', kanji: '影', minScore: 1680, tone: 'epic', gold: 18000, gems: 360, medals: 10, scrolls: 0, rareScrolls: 2 },
];

export function getCurrentPvpLeague(score: number): PvpLeagueDef {
  let current = PVP_LEAGUES[0]!;
  for (const league of PVP_LEAGUES) {
    if (score >= league.minScore) current = league;
  }
  return current;
}

export function getNextPvpLeague(score: number): PvpLeagueDef | null {
  return PVP_LEAGUES.find((l) => l.minScore > score) ?? null;
}

export type PvpMatchRecord = {
  id: string;
  opponentId: string;
  codename: string;
  power: number;
  won: boolean;
  scoreDelta: number;
  at: number;
  emblem: 'leaf' | 'flame' | 'moon';
  isCloudPlayer: boolean;
  portraitHint: number;
};

export type PvpProgress = {
  dayKey: string;
  attemptsUsed: number;
  wins: number;
  losses: number;
  streak: number;
  bestStreak: number;
  score: number;
  claimedLeagues: PvpLeagueId[];
  history: PvpMatchRecord[];
};

export type PvpOpponent = {
  id: string;
  codename: string;
  title: string;
  level: number;
  stage: number;
  power: number;
  wins: number;
  emblem: 'leaf' | 'flame' | 'moon';
  isCloudPlayer: boolean;
  difficulty: 'Accessible' | 'Équilibré' | 'Redoutable';
  scoreReward: number;
  portraitHint: number;
};

export type PvpClashResult = {
  won: boolean;
  scoreGain: number;
  playerDmg: number;
  rivalDmg: number;
  powerRatio: number;
  winChance: number;
};

const todayKey = () => new Date().toISOString().slice(0, 10);

export function createEmptyPvpProgress(day = todayKey()): PvpProgress {
  return {
    dayKey: day,
    attemptsUsed: 0,
    wins: 0,
    losses: 0,
    streak: 0,
    bestStreak: 0,
    score: 1000,
    claimedLeagues: [],
    history: [],
  };
}

export function loadPvpProgress(): PvpProgress {
  const today = todayKey();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyPvpProgress(today);
    const parsed = JSON.parse(raw) as Partial<PvpProgress>;
    const score = Number.isFinite(parsed.score) ? Math.max(0, Math.floor(parsed.score!)) : 1000;
    const bestStreak = Number.isFinite(parsed.bestStreak) ? Math.max(0, Math.floor(parsed.bestStreak!)) : 0;
    const wins = Number.isFinite(parsed.wins) ? Math.max(0, Math.floor(parsed.wins!)) : 0;
    const losses = Number.isFinite(parsed.losses) ? Math.max(0, Math.floor(parsed.losses!)) : 0;
    const streak = Number.isFinite(parsed.streak) ? Math.max(0, Math.floor(parsed.streak!)) : 0;
    const validIds = new Set<PvpLeagueId>(PVP_LEAGUES.map((l) => l.id));
    const claimedLeagues = Array.isArray(parsed.claimedLeagues)
      ? Array.from(new Set(parsed.claimedLeagues.filter((id): id is PvpLeagueId => validIds.has(id as PvpLeagueId))))
      : [];
    const history = Array.isArray(parsed.history)
      ? parsed.history
          .filter((h): h is PvpMatchRecord => Boolean(h && typeof h.codename === 'string' && Number.isFinite(h.power)))
          .slice(0, 10)
      : [];
    if (parsed.dayKey !== today) {
      return {
        dayKey: today,
        attemptsUsed: 0,
        wins,
        losses,
        streak,
        bestStreak,
        score,
        claimedLeagues,
        history,
      };
    }
    const attemptsUsed = Number.isFinite(parsed.attemptsUsed)
      ? Math.max(0, Math.min(MAX_DAILY_PVP_ATTEMPTS, Math.floor(parsed.attemptsUsed!)))
      : 0;
    return { dayKey: today, attemptsUsed, wins, losses, streak, bestStreak, score, claimedLeagues, history };
  } catch {
    return createEmptyPvpProgress(today);
  }
}

export function savePvpProgress(progress: PvpProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage optional
  }
}

function classifyOpponent(playerPower: number, rivalPower: number): {
  difficulty: PvpOpponent['difficulty'];
  scoreReward: number;
} {
  const ratio = playerPower > 0 ? rivalPower / playerPower : 1;
  if (ratio <= 0.92) return { difficulty: 'Accessible', scoreReward: 24 };
  if (ratio <= 1.12) return { difficulty: 'Équilibré', scoreReward: 38 };
  return { difficulty: 'Redoutable', scoreReward: 56 };
}

const FALLBACK_TEMPLATES: Array<{
  id: string;
  codename: string;
  title: string;
  emblem: 'leaf' | 'flame' | 'moon';
  mult: number;
  portraitHint: number;
}> = [
  {
    id: 'rival-kaze',
    codename: 'Kaze-no-Kiri',
    title: 'Genin prometteur',
    emblem: 'leaf',
    mult: 0.84,
    portraitHint: 20,
  },
  {
    id: 'rival-enma',
    codename: 'Enma-Shin',
    title: 'Maître du chakra',
    emblem: 'flame',
    mult: 1.0,
    portraitHint: 19,
  },
  {
    id: 'rival-ametsuki',
    codename: 'Ame-Tsuki',
    title: 'Ombre légendaire',
    emblem: 'moon',
    mult: 1.18,
    portraitHint: 18,
  },
];

export function buildPvpOpponents(
  rows: LeaderboardRow[],
  myUid: string | null,
  playerPower: number,
  playerLevel: number,
  playerStage: number
): PvpOpponent[] {
  const safePower = Math.max(800, Math.round(playerPower));
  const candidates = rows.filter((r) => !myUid || r.uid !== myUid);

  const cloudPicked: PvpOpponent[] = [];
  if (candidates.length > 0) {
    const sorted = [...candidates].sort((a, b) => Math.abs(a.power - safePower) - Math.abs(b.power - safePower));
    const slice = sorted.slice(0, 3);
    slice.forEach((row, idx) => {
      const meta = classifyOpponent(safePower, row.power);
      cloudPicked.push({
        id: `cloud-${row.uid}`,
        codename: row.codename,
        title: row.title,
        level: row.level,
        stage: row.stage,
        power: Math.max(500, Math.round(row.power)),
        wins: row.wins,
        emblem: row.emblem,
        isCloudPlayer: true,
        difficulty: meta.difficulty,
        scoreReward: meta.scoreReward,
        portraitHint: [14, 18, 15, 17, 16][idx % 5] ?? 18,
      });
    });
  }

  const filled = [...cloudPicked];
  for (let i = filled.length; i < 3; i++) {
    const tpl = FALLBACK_TEMPLATES[i] ?? FALLBACK_TEMPLATES[0]!;
    const power = Math.max(600, Math.round(safePower * tpl.mult));
    const meta = classifyOpponent(safePower, power);
    filled.push({
      id: tpl.id,
      codename: tpl.codename,
      title: tpl.title,
      level: Math.max(1, playerLevel + (i - 1)),
      stage: Math.max(1, playerStage + (i - 1)),
      power,
      wins: 12 + i * 19,
      emblem: tpl.emblem,
      isCloudPlayer: false,
      difficulty: meta.difficulty,
      scoreReward: meta.scoreReward,
      portraitHint: tpl.portraitHint,
    });
  }

  return filled;
}

export function resolvePvpClash(
  playerPower: number,
  opponent: PvpOpponent,
  currentStreak: number
): PvpClashResult {
  const safePlayer = Math.max(500, playerPower);
  const safeRival = Math.max(500, opponent.power);
  const powerRatio = safePlayer / safeRival;
  const winChance = Math.max(0.2, Math.min(0.92, 0.52 + (powerRatio - 1) * 0.65));
  const won = Math.random() < winChance;
  const basePlayer = Math.round(safePlayer * (won ? 1.15 : 0.82) * (0.9 + Math.random() * 0.25));
  const baseRival = Math.round(safeRival * (won ? 0.72 : 1.12) * (0.9 + Math.random() * 0.22));
  const streakBonus = won ? Math.min(20, currentStreak * 4) : 0;
  const scoreGain = won ? opponent.scoreReward + streakBonus : -Math.max(8, Math.round(opponent.scoreReward * 0.35));
  return {
    won,
    scoreGain,
    playerDmg: basePlayer,
    rivalDmg: baseRival,
    powerRatio,
    winChance,
  };
}

export function estimatePvpReward(stage: number, streak: number): {
  gold: number;
  gems: number;
  medals: number;
} {
  const tierBonus = Math.min(1.8, 1 + Math.floor(Math.max(0, streak) / 2) * 0.15);
  return {
    gold: Math.round((450 + stage * 45) * tierBonus),
    gems: Math.min(60, 18 + Math.min(20, Math.max(0, streak) * 3)),
    medals: streak >= 3 ? 2 : 1,
  };
}
