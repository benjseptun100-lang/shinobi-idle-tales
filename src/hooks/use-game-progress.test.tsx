import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createGameState } from '@/lib/game';

const cloud = vi.hoisted(() => ({ rpc: vi.fn(), read: vi.fn(), subscribe: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: { user: { id: 'player' } } }, error: null }),
      onAuthStateChange: cloud.subscribe,
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: cloud.read }) }) }),
    rpc: cloud.rpc,
  },
}));
import { useGameProgress } from './use-game-progress';

describe('Cloud snapshot deduplication', () => {
  beforeEach(() => {
    localStorage.clear();
    cloud.rpc.mockReset().mockResolvedValue({ data: true, error: null });
    cloud.read.mockReset().mockResolvedValue({ data: null, error: null });
    cloud.subscribe.mockReset().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } });
  });

  it('sends one online write for repeated identical snapshots, then saves changed progress', async () => {
    const hook = renderHook(() => useGameProgress());
    await waitFor(() => expect(hook.result.current.userId).toBe('player'));
    await waitFor(() => expect(hook.result.current.ready).toBe(true));
    await act(() => hook.result.current.sync());
    expect(cloud.rpc).toHaveBeenCalledTimes(1);
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 5));
      hook.result.current.setState(s => ({ ...s }));
    });
    await act(() => hook.result.current.sync());
    expect(cloud.rpc).toHaveBeenCalledTimes(1);
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 5));
      hook.result.current.setState(s => ({ ...s, gold: s.gold + 1 }));
    });
    await act(() => hook.result.current.sync());
    expect(cloud.rpc).toHaveBeenCalledTimes(2);
    const initialGold = createGameState().gold;
    expect(cloud.rpc.mock.calls[1]?.[1].p.state.gold).toBe(initialGold + 1);
    hook.unmount();
  });

  it('does not repeat a refused unchanged snapshot, retaining it locally', async () => {
    cloud.rpc.mockResolvedValue({ data: false, error: null });
    const hook = renderHook(() => useGameProgress());
    await waitFor(() => expect(hook.result.current.userId).toBe('player'));
    await waitFor(() => expect(hook.result.current.ready).toBe(true));
    await act(() => hook.result.current.sync());
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 5));
      hook.result.current.setState(s => ({ ...s }));
    });
    await act(() => hook.result.current.sync());
    expect(cloud.rpc).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem('shinobi-progress-v1:player') ?? '{}').state.gold).toBe(createGameState().gold);
    hook.unmount();
  });

  it('retries transport failures without treating them as saved', async () => {
    cloud.rpc.mockResolvedValueOnce({ data: null, error: new Error('offline') });
    const hook = renderHook(() => useGameProgress());
    await waitFor(() => expect(hook.result.current.userId).toBe('player'));
    await waitFor(() => expect(hook.result.current.ready).toBe(true));
    await act(() => hook.result.current.sync());
    await act(() => hook.result.current.sync());
    expect(cloud.rpc).toHaveBeenCalledTimes(2);
    hook.unmount();
  });
  it('does not copy the previous player state into a different account during a failed Cloud read', async () => {
    const hook = renderHook(() => useGameProgress());
    await waitFor(() => expect(hook.result.current.userId).toBe('player'));
    await waitFor(() => expect(hook.result.current.ready).toBe(true));
    await act(() => hook.result.current.setState(s => ({ ...s, profile: { ...s.profile, codename: 'Private player one' } })));
    cloud.read.mockRejectedValueOnce(new Error('offline'));
    const subscriber = cloud.subscribe.mock.calls[0]?.[0];
    expect(typeof subscriber).toBe('function');
    await act(async () => subscriber('SIGNED_IN', { user: { id: 'other-player' } }));
    await waitFor(() => expect(hook.result.current.userId).toBe('other-player'));
    await waitFor(() => expect(hook.result.current.ready).toBe(true));
    expect(hook.result.current.state.profile.codename).toBe(createGameState().profile.codename);
    expect(localStorage.getItem('shinobi-progress-v1:other-player')).not.toContain('Private player one');
    hook.unmount();
  });
});