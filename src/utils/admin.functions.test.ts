import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => ({ middleware: () => ({ handler: (handler: unknown) => handler }) }),
}));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
import { listDatabaseActivity } from './admin.functions';

const rpc = vi.fn();
const limit = vi.fn();
const order = vi.fn(() => ({ limit }));
const select = vi.fn(() => ({ order }));
const from = vi.fn(() => ({ select }));
const read = listDatabaseActivity as unknown as (args: { context: { userId: string; supabase: { rpc: typeof rpc; from: typeof from } } }) => Promise<unknown>;
const context = { userId: 'player', supabase: { rpc, from } };

describe('admin database monitoring access', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('denies ordinary players before reading any activity', async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(read({ context })).rejects.toThrow('Accès réservé');
    expect(from).not.toHaveBeenCalled();
  });
  it('denies role lookup failures instead of exposing metrics', async () => {
    rpc.mockResolvedValue({ data: true, error: { message: 'unavailable' } });
    await expect(read({ context })).rejects.toThrow('Accès réservé');
    expect(from).not.toHaveBeenCalled();
  });
  it('reads only the latest 31 samples as the authenticated administrator', async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    limit.mockResolvedValue({ data: [{ sample_day: '2026-12-03' }], error: null });
    await expect(read({ context })).resolves.toEqual([{ sample_day: '2026-12-03' }]);
    expect(rpc).toHaveBeenCalledWith('has_role', { _user_id: 'player', _role: 'admin' });
    expect(from).toHaveBeenCalledWith('database_activity_samples');
    expect(order).toHaveBeenCalledWith('captured_at', { ascending: false });
    expect(limit).toHaveBeenCalledWith(31);
  });
  it('does not report failed database reads as zero activity', async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    limit.mockResolvedValue({ data: null, error: { message: 'unavailable' } });
    await expect(read({ context })).rejects.toThrow('Impossible de charger');
  });
});