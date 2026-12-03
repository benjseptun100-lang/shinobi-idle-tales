import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const controller = vi.hoisted(() => ({ play: vi.fn(), setMuted: vi.fn(), stop: vi.fn(), suspend: vi.fn(), dispose: vi.fn() }));
vi.mock('@/lib/game-sound', () => ({ createGameSound: () => controller }));
import { useGameSound } from './use-game-sound';

describe('device sound preference', () => {
  beforeEach(() => { vi.clearAllMocks(); localStorage.clear(); });
  it('restores the muted preference without playing on load', () => {
    localStorage.setItem('shinobi-effects-sound', 'off');
    const { result, unmount } = renderHook(useGameSound);
    expect(result.current.enabled).toBe(false);
    expect(controller.setMuted).toHaveBeenCalledWith(true);
    expect(controller.play).not.toHaveBeenCalled();
    unmount();
  });
  it('persists toggles on the device, not in game progress', () => {
    const { result, unmount } = renderHook(useGameSound);
    act(() => result.current.toggle());
    expect(result.current.enabled).toBe(false);
    expect(localStorage.getItem('shinobi-effects-sound')).toBe('off');
    act(() => result.current.toggle());
    expect(localStorage.getItem('shinobi-effects-sound')).toBe('on');
    unmount();
  });
  it('disposes audio on leaving the game', () => {
    const { unmount } = renderHook(useGameSound);
    unmount(); expect(controller.dispose).toHaveBeenCalledTimes(1);
  });
  it('suspends pagehide audio even before the visibility state updates', () => {
    const { unmount } = renderHook(useGameSound);
    act(() => window.dispatchEvent(new Event('pagehide')));
    expect(controller.suspend).toHaveBeenCalledTimes(1);
    unmount();
  });
});