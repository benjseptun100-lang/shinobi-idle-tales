import { describe, expect, it } from 'vitest';
import { activityInterval, type ActivitySample } from './database-monitoring';

const baseline: ActivitySample = {
  sample_day: '2026-12-03', captured_at: '2026-12-03T02:00:00Z', stats_reset: null,
  database_started_at: '2026-11-29T00:00:00Z', save_inserts: 1, save_updates: 100,
  refusal_inserts: 10, commits: 200, rollbacks: 3, blocks_read: 100, blocks_hit: 900,
  database_bytes: 12000000, progress_bytes: 32000, connections: 14,
};
const next: ActivitySample = { ...baseline, sample_day: '2026-12-04', captured_at: '2026-12-04T02:00:00Z', save_updates: 148, refusal_inserts: 12, commits: 300, rollbacks: 4, blocks_read: 110, blocks_hit: 990 };

describe('daily save and database monitoring', () => {
  it('measures save writes and database usage over the actual interval', () => {
    expect(activityInterval(baseline, next)).toEqual({ hours: 24, writes: 48, writesPerHour: 2, refusals: 2, transactions: 101, cacheHitRate: 0.9 });
  });
  it('does not invent savings or activity before a second sample', () => {
    expect(activityInterval(undefined, baseline)).toBeNull();
  });
  it('excludes comparisons across a statistics reset', () => {
    expect(activityInterval(baseline, { ...next, stats_reset: '2026-12-04T00:00:00Z' })).toBeNull();
  });
  it('excludes comparisons across restarts or decreasing table counters', () => {
    expect(activityInterval(baseline, { ...next, database_started_at: '2026-12-04T00:00:00Z' })).toBeNull();
    expect(activityInterval(baseline, { ...next, save_updates: 99 })).toBeNull();
  });
  it('normalizes a missed collection using elapsed time, not a fictitious day', () => {
    expect(activityInterval(baseline, { ...next, captured_at: '2026-12-05T02:00:00Z' })?.writesPerHour).toBe(1);
  });
  it('keeps zero traffic distinct from missing measurements', () => {
    const interval = activityInterval(baseline, { ...baseline, captured_at: next.captured_at });
    expect(interval?.writes).toBe(0);
    expect(interval?.cacheHitRate).toBeNull();
  });
});