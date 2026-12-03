import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createGameSound } from './game-sound';

const param = () => ({ setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() });
const oscillator = () => ({ type: 'sine', frequency: param(), connect: vi.fn(), disconnect: vi.fn(), start: vi.fn(), stop: vi.fn(), onended: null });
const createOscillator = vi.fn(oscillator);
const createGain = vi.fn(() => ({ gain: param(), connect: vi.fn(), disconnect: vi.fn() }));
const ctx = { state: 'running', currentTime: 1, destination: {}, createOscillator, createGain, resume: vi.fn(), suspend: vi.fn().mockResolvedValue(undefined), close: vi.fn().mockResolvedValue(undefined) };
const Audio = vi.fn(function () { return ctx; });

describe('lightweight gesture audio', () => {
  beforeEach(() => { vi.clearAllMocks(); ctx.state = 'running'; vi.stubGlobal('AudioContext', Audio); vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible'); });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });
  it('does not create an audio context on page load', () => {
    createGameSound(); expect(Audio).not.toHaveBeenCalled();
  });
  it('plays two quiet attack voices shorter than a second', async () => {
    await createGameSound().play('attack');
    expect(createOscillator).toHaveBeenCalledTimes(2);
    expect(createOscillator.mock.results[0]?.value.start.mock.calls[0]?.[0]).toBeCloseTo(1.05);
    expect(createOscillator.mock.results[0]?.value.stop.mock.calls[0]?.[0]).toBeCloseTo(1.195);
    expect(createGain.mock.results[0]?.value.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0.055, 1.062);
  });
  it('plays a three-note summon and reuses the same context', async () => {
    const sound = createGameSound();
    await sound.play('attack'); await sound.play('summon');
    expect(Audio).toHaveBeenCalledTimes(1);
    expect(createOscillator).toHaveBeenCalledTimes(5);
    expect(createOscillator.mock.results[4]?.value.start.mock.calls[0]?.[0]).toBeCloseTo(1.19);
    expect(createOscillator.mock.results[4]?.value.stop.mock.calls[0]?.[0]).toBeCloseTo(1.525);
  });
  it('mute immediately stops existing voices and prevents new audio', async () => {
    const sound = createGameSound(); await sound.play('attack'); sound.setMuted(true); await sound.play('summon');
    expect(createOscillator).toHaveBeenCalledTimes(2);
    expect(createOscillator.mock.results[0]?.value.stop).toHaveBeenCalledTimes(2);
  });
  it('does not play in a hidden tab', async () => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    await createGameSound().play('attack'); expect(Audio).not.toHaveBeenCalled();
  });
  it('cancels pending resume when muted', async () => {
    ctx.state = 'suspended'; let resolve: (() => void) | undefined;
    ctx.resume.mockImplementation(() => new Promise<void>(r => { resolve = r; }));
    const sound = createGameSound(); const playing = sound.play('summon');
    sound.setMuted(true); ctx.state = 'running'; resolve?.(); await playing;
    expect(createOscillator).not.toHaveBeenCalled();
  });
  it('silences and closes resources on cleanup', async () => {
    const sound = createGameSound(); await sound.play('attack'); sound.dispose(); await sound.play('summon');
    expect(ctx.close).toHaveBeenCalledTimes(1); expect(createOscillator).toHaveBeenCalledTimes(2);
  });
  it('audio device failures do not interrupt the game', async () => {
    Audio.mockImplementationOnce(function () { throw new Error('device unavailable'); });
    await expect(createGameSound().play('attack')).resolves.toBeUndefined();
  });
});