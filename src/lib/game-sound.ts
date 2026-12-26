export type SoundKind = 'attack' | 'summon' | 'skill' | 'ultimate' | 'upgrade' | 'reveal';

// No audio files or network calls: a few quiet, short-lived Web Audio voices.
// Nothing browser-specific is evaluated until the player's first gesture.
export function createGameSound() {
  let context: AudioContext | null = null;
  let muted = false;
  let disposed = false;
  let generation = 0;
  const hidden = () => document.visibilityState === 'hidden';
  const voices = new Set<OscillatorNode>();
  function stop() {
    generation++;
    for (const voice of voices) { try { voice.stop(); } catch { /* Already ended. */ } voice.disconnect(); }
    voices.clear();
  }
  function tone(ctx: AudioContext, start: number, frequency: number, endFrequency: number, duration: number, volume: number, type: OscillatorType) {
    const voice = ctx.createOscillator();
    const gain = ctx.createGain();
    voice.type = type;
    voice.frequency.setValueAtTime(frequency, start);
    voice.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    voice.connect(gain); gain.connect(ctx.destination);
    voices.add(voice);
    voice.onended = () => { voices.delete(voice); voice.disconnect(); gain.disconnect(); };
    voice.start(start); voice.stop(start + duration + 0.015);
  }
  return {
    stop,
    setMuted(value: boolean) { muted = value; if (value) stop(); },
    async play(kind: SoundKind) {
      if (muted || disposed || typeof window === 'undefined' || hidden()) return;
      try {
        const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Audio) return;
        context ??= new Audio();
        stop();
        const request = generation;
        if (context.state === 'suspended') await context.resume();
        if (request !== generation || muted || disposed || hidden() || context.state !== 'running') return;
        const ctx = context;
        // Give a newly resumed mobile output a render quantum before its envelope.
        const now = ctx.currentTime + 0.05;
        if (kind === 'attack') {
          tone(ctx, now, 420, 95, 0.13, 0.055, 'triangle');
          tone(ctx, now + 0.025, 130, 65, 0.12, 0.06, 'sine');
        } else if (kind === 'skill') {
          tone(ctx, now, 320, 760, 0.18, 0.045, 'sawtooth');
          tone(ctx, now + 0.05, 640, 220, 0.22, 0.04, 'triangle');
        } else if (kind === 'ultimate') {
          tone(ctx, now, 180, 90, 0.35, 0.065, 'sine');
          tone(ctx, now + 0.02, 260, 880, 0.28, 0.045, 'triangle');
          tone(ctx, now + 0.14, 523.25, 1046.5, 0.36, 0.038, 'sine');
        } else if (kind === 'upgrade') {
          [392, 523.25, 659.25].forEach((pitch, index) => tone(ctx, now + index * 0.055, pitch, pitch * 1.01, 0.18, 0.035, 'sine'));
        } else if (kind === 'reveal') {
          [523.25, 659.25, 783.99, 1046.5].forEach((pitch, index) => tone(ctx, now + index * 0.065, pitch, pitch * 1.005, 0.26, 0.032, 'triangle'));
        } else {
          [523.25, 659.25, 783.99].forEach((pitch, index) => tone(ctx, now + index * 0.07, pitch, pitch * 1.005, 0.32, 0.035, 'sine'));
        }
      } catch { /* Audio restrictions never interrupt gameplay. */ }
    },
    suspend() { stop(); if (context?.state === 'running') void context.suspend().catch(() => {}); },
    dispose() { disposed = true; stop(); if (context && context.state !== 'closed') void context.close().catch(() => {}); context = null; },
  };
}