import type { Database } from '@/integrations/supabase/types';

export type ActivitySample = Database['public']['Tables']['database_activity_samples']['Row'];
const counters = ['save_inserts', 'save_updates', 'refusal_inserts', 'commits', 'rollbacks', 'blocks_read', 'blocks_hit'] as const;

// PostgreSQL statistics are indicative operations, not confirmed saves or billed compute.
export function activityInterval(previous: ActivitySample | undefined, current: ActivitySample) {
  if (!previous) return null;
  const hours = (Date.parse(current.captured_at) - Date.parse(previous.captured_at)) / 3_600_000;
  if (!Number.isFinite(hours) || hours <= 0 || current.stats_reset !== previous.stats_reset || current.database_started_at !== previous.database_started_at) return null;
  if (counters.some(key => !Number.isSafeInteger(current[key]) || !Number.isSafeInteger(previous[key]) || current[key] < previous[key])) return null;
  const writes = current.save_inserts - previous.save_inserts + current.save_updates - previous.save_updates;
  const reads = current.blocks_read - previous.blocks_read;
  const hits = current.blocks_hit - previous.blocks_hit;
  return {
    hours,
    writes,
    writesPerHour: writes / hours,
    refusals: current.refusal_inserts - previous.refusal_inserts,
    transactions: current.commits - previous.commits + current.rollbacks - previous.rollbacks,
    cacheHitRate: hits + reads > 0 ? hits / (hits + reads) : null,
  };
}