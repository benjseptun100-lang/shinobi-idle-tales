import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { User } from 'firebase/auth';
import { createGameState } from '../lib/game';
import { saveKey, type GameSave } from '../lib/game-save';
import { useGameProgress } from './use-game-progress';

const mocks = vi.hoisted(() => ({
  auth: { user: null as User | null, authReady: true },
  load: vi.fn(), push: vi.fn(),
}));
vi.mock('@/src/components/auth-provider', () => ({ useAuth: () => mocks.auth }));
vi.mock('@/src/lib/cloud-sync', () => ({ loadCloudSave: mocks.load, syncUserDocuments: mocks.push }));

const account = (uid: string) => ({ uid, emailVerified: true } as User);
const save = (wins: number, savedAt = Date.now() - 10000): GameSave => ({
  version: 1, savedAt, state: { ...createGameState(), wins },
});

beforeEach(() => {
  localStorage.clear(); vi.useFakeTimers(); vi.clearAllMocks();
  mocks.auth.user = null; mocks.push.mockResolvedValue(undefined);
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('device and account isolation', () => {
  it('loads cloud progress after a fresh guest tick without uploading the guest', async () => {
    const cloud = save(500);
    mocks.load.mockResolvedValue(cloud);
    const hook = renderHook(() => useGameProgress());
    await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
    expect(localStorage.getItem(saveKey(null))).not.toBeNull();
    await act(async () => { mocks.auth.user = account('player'); hook.rerender(); });
    expect(hook.result.current.state.wins).toBe(500);
    expect(mocks.push).not.toHaveBeenCalled();
    expect(JSON.parse(localStorage.getItem(saveKey('player'))!).state.wins).toBe(500);
  });

  it('blocks actions and manual cloud uploads until account loading finishes', async () => {
    let resolve!: (value: GameSave) => void;
    mocks.load.mockReturnValue(new Promise<GameSave>(r => { resolve = r; }));
    const hook = renderHook(() => useGameProgress());
    await act(async () => { mocks.auth.user = account('player'); hook.rerender(); });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
      await hook.result.current.syncCloudNow();
      expect(await hook.result.current.act({ type: 'sync' })).toBeNull();
    });
    expect(localStorage.getItem(saveKey('player'))).toBeNull();
    expect(mocks.push).not.toHaveBeenCalled();
    await act(async () => { resolve(save(700)); });
    expect(hook.result.current.state.wins).toBe(700);
    expect(hook.result.current.ready).toBe(true);
  });

  it('does not overwrite cloud when loading fails', async () => {
    mocks.load.mockRejectedValue(new Error('Unavailable or invalid save'));
    const hook = renderHook(() => useGameProgress());
    await act(async () => { mocks.auth.user = account('player'); hook.rerender(); });
    await act(async () => { await hook.result.current.syncCloudNow(); });
    expect(mocks.push).not.toHaveBeenCalled();
    expect(localStorage.getItem(saveKey('player'))).toBeNull();
  });

  it('retries a failed cloud load when the network returns without uploading the guest', async () => {
    mocks.load.mockRejectedValueOnce(new Error('Offline')).mockResolvedValue(save(800));
    const hook = renderHook(() => useGameProgress());
    await act(async () => { mocks.auth.user = account('player'); hook.rerender(); });
    expect(hook.result.current.ready).toBe(false);
    await act(async () => { window.dispatchEvent(new Event('online')); });
    expect(hook.result.current.state.wins).toBe(800);
    expect(hook.result.current.ready).toBe(true);
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it('lets unverified users play locally without creating an account save', async () => {
    const hook = renderHook(() => useGameProgress());
    await act(async () => {
      mocks.auth.user = { uid: 'player', emailVerified: false } as User;
      hook.rerender();
    });
    expect(hook.result.current.ready).toBe(true);
    await act(async () => { await hook.result.current.act({ type: 'sync' }); });
    expect(localStorage.getItem(saveKey(null))).not.toBeNull();
    expect(localStorage.getItem(saveKey('player'))).toBeNull();
    expect(mocks.push).not.toHaveBeenCalled();
    mocks.load.mockResolvedValue(save(600));
    await act(async () => { mocks.auth.user = account('player'); hook.rerender(); });
    expect(hook.result.current.state.wins).toBe(600);
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it('initializes a genuinely new cloud account from the guest save', async () => {
    localStorage.setItem(saveKey(null), JSON.stringify(save(40)));
    mocks.load.mockResolvedValue(null);
    const hook = renderHook(() => useGameProgress());
    await act(async () => { mocks.auth.user = account('new'); hook.rerender(); });
    expect(mocks.push).toHaveBeenCalledOnce();
    expect(mocks.push.mock.calls[0][1].state.wins).toBe(40);
  });

  it('restores the guest on logout and keeps legacy heroes on local reload', async () => {
    const guest = save(15);
    guest.state.ninjas.push({ ...guest.state.ninjas[0], id: 16, portrait: 15 });
    localStorage.setItem(saveKey(null), JSON.stringify(guest));
    mocks.load.mockResolvedValue(save(900));
    const hook = renderHook(() => useGameProgress());
    await act(async () => { mocks.auth.user = account('player'); hook.rerender(); });
    expect(hook.result.current.state.wins).toBe(900);
    await act(async () => { mocks.auth.user = null; hook.rerender(); await vi.advanceTimersByTimeAsync(1000); });
    expect(hook.result.current.state.wins).toBe(15);
    expect(JSON.parse(localStorage.getItem(saveKey(null))!).state.ninjas.at(-1).portrait).toBe(15);
  });
});