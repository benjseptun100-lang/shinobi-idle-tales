const LOGIN_CALENDAR_KEY = 'shinobi-login-calendar-v1';

export type LoginCalendarReward = {
  day: number;
  title: string;
  kanji: string;
  isGrandChest?: boolean;
  gold: number;
  gems: number;
  chakra: number;
  medals: number;
  scrolls: number;
  potions: number;
  rareScrolls: number;
};

export const LOGIN_CALENDAR_REWARDS: LoginCalendarReward[] = [
  { day: 1, title: 'Offrande du matin', kanji: '初', gold: 1500, gems: 40, chakra: 0, medals: 0, scrolls: 0, potions: 0, rareScrolls: 0 },
  { day: 2, title: 'Flux matinal', kanji: '気', gold: 0, gems: 50, chakra: 160, medals: 0, scrolls: 0, potions: 1, rareScrolls: 0 },
  { day: 3, title: 'Parchemin d’étude', kanji: '知', gold: 1800, gems: 70, chakra: 0, medals: 0, scrolls: 1, potions: 0, rareScrolls: 0 },
  { day: 4, title: 'Sceau du dojo', kanji: '印', gold: 0, gems: 90, chakra: 180, medals: 2, scrolls: 0, potions: 0, rareScrolls: 0 },
  { day: 5, title: 'Bourse du village', kanji: '財', gold: 3500, gems: 120, chakra: 0, medals: 0, scrolls: 0, potions: 1, rareScrolls: 0 },
  { day: 6, title: 'Veille des anciens', kanji: '灯', gold: 2500, gems: 150, chakra: 220, medals: 2, scrolls: 1, potions: 0, rareScrolls: 0 },
  { day: 7, title: 'Coffre du Kage', kanji: '宝', isGrandChest: true, gold: 8000, gems: 350, chakra: 400, medals: 5, scrolls: 1, potions: 1, rareScrolls: 1 },
];

export type LoginCalendarState = {
  claimedDays: number; // 0..7 claimed in current cycle
  lastClaimKey: string; // YYYY-MM-DD
  totalCycles: number;
};

export function todayDayKey(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

function dayDiff(prevKey: string, nextKey: string): number {
  if (!prevKey || !nextKey) return 999;
  const a = Date.parse(`${prevKey}T00:00:00Z`);
  const b = Date.parse(`${nextKey}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 999;
  return Math.round((b - a) / 86_400_000);
}

export function loadLoginCalendar(): LoginCalendarState {
  try {
    const raw = localStorage.getItem(LOGIN_CALENDAR_KEY);
    if (!raw) return { claimedDays: 0, lastClaimKey: '', totalCycles: 0 };
    const parsed = JSON.parse(raw) as Partial<LoginCalendarState>;
    return {
      claimedDays:
        typeof parsed.claimedDays === 'number' && Number.isFinite(parsed.claimedDays)
          ? Math.max(0, Math.min(7, Math.floor(parsed.claimedDays)))
          : 0,
      lastClaimKey: typeof parsed.lastClaimKey === 'string' ? parsed.lastClaimKey : '',
      totalCycles:
        typeof parsed.totalCycles === 'number' && Number.isFinite(parsed.totalCycles)
          ? Math.max(0, Math.floor(parsed.totalCycles))
          : 0,
    };
  } catch {
    return { claimedDays: 0, lastClaimKey: '', totalCycles: 0 };
  }
}

export function saveLoginCalendar(state: LoginCalendarState): void {
  try {
    localStorage.setItem(LOGIN_CALENDAR_KEY, JSON.stringify(state));
  } catch {
    // Optional local persistence
  }
}

export function getLoginCalendarStatus(state: LoginCalendarState, now = Date.now()) {
  const today = todayDayKey(now);
  const claimedToday = state.lastClaimKey === today;
  const gap = dayDiff(state.lastClaimKey, today);

  // If a full 7-day cycle finished on an earlier day, rollover cleanly to day 1
  let effectiveClaimed = state.claimedDays;
  if (!claimedToday && state.claimedDays >= 7) {
    effectiveClaimed = 0;
  } else if (!claimedToday && state.lastClaimKey && gap > 2) {
    // Gentle grace window: keep progress if player returns within 2 days, reset after 3+ days away
    effectiveClaimed = 0;
  }

  const nextDay = Math.min(7, effectiveClaimed + 1);
  const canClaim = !claimedToday;
  const reward = LOGIN_CALENDAR_REWARDS[nextDay - 1] ?? LOGIN_CALENDAR_REWARDS[0];
  const streakCount = claimedToday ? effectiveClaimed : effectiveClaimed;
  // +10% bonus ryō/gems/chakra per consecutive day in the active cycle (up to +70% on Day 7)
  const streakBonusPct = Math.min(70, Math.max(0, (nextDay - 1) * 10));
  const daysToGrandChest = Math.max(0, 7 - (claimedToday ? effectiveClaimed : effectiveClaimed));
  return {
    today,
    claimedToday,
    effectiveClaimed,
    nextDay,
    canClaim,
    reward,
    gap,
    streakCount,
    streakBonusPct,
    daysToGrandChest,
  };
}

export function getStreakBonusLabel(nextDay: number): string {
  const pct = Math.min(70, Math.max(0, (nextDay - 1) * 10));
  return pct > 0 ? `+${pct} % bonus série` : 'Début de série';
}

export function markLoginCalendarClaimed(prev: LoginCalendarState, now = Date.now()): LoginCalendarState {
  const status = getLoginCalendarStatus(prev, now);
  if (!status.canClaim) return prev;
  const nextClaimed = status.nextDay;
  const completedCycle = nextClaimed >= 7;
  const next: LoginCalendarState = {
    claimedDays: nextClaimed,
    lastClaimKey: status.today,
    totalCycles: prev.totalCycles + (completedCycle ? 1 : 0),
  };
  saveLoginCalendar(next);
  return next;
}

export function summarizeRewardShort(r: LoginCalendarReward): string {
  const parts: string[] = [];
  if (r.gems > 0) parts.push(`${r.gems} gem.`);
  if (r.rareScrolls > 0) parts.push(`${r.rareScrolls} rare`);
  else if (r.scrolls > 0) parts.push(`${r.scrolls} parch.`);
  else if (r.medals > 0) parts.push(`${r.medals} méd.`);
  else if (r.chakra > 0) parts.push(`${r.chakra} ch.`);
  else if (r.gold > 0) parts.push(`${r.gold} ryō`);
  return parts.join(' · ');
}
