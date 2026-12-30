export type SoundKind =
  | 'attack'
  | 'summon'
  | 'summonSR'
  | 'summonSSR'
  | 'summonUR'
  | 'optimize'
  | 'skill'
  | 'ultimate'
  | 'victory'
  | 'upgrade'
  | 'hurt'
  | 'ui';

// Japanese Yo pentatonic scale (D4, E4, G4, A4, B4, D5, E5, G5)
const PENTATONIC = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99];

// No audio files or network calls: a few quiet, short-lived Web Audio voices.
// Nothing browser-specific is evaluated until the player's first gesture.
export function createGameSound() {
  let context: AudioContext | null = null;
  let muted = false;
  let ambianceOn = true;
  let disposed = false;
  let generation = 0;
  let ambianceTimer: number | null = null;
  let noteIndex = 0;
  const hidden = () => typeof document !== 'undefined' && document.visibilityState === 'hidden';
  const voices = new Set<OscillatorNode>();

  function ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Audio =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Audio) return null;
    context ??= new Audio();
    return context;
  }

  function stop() {
    generation++;
    for (const voice of voices) {
      try {
        voice.stop();
      } catch {
        /* Already ended. */
      }
      voice.disconnect();
    }
    voices.clear();
  }

  function stopAmbianceTimer() {
    if (ambianceTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(ambianceTimer);
      ambianceTimer = null;
    }
  }

  function tone(
    ctx: AudioContext,
    start: number,
    frequency: number,
    endFrequency: number,
    duration: number,
    volume: number,
    type: OscillatorType
  ) {
    const voice = ctx.createOscillator();
    const gain = ctx.createGain();
    voice.type = type;
    voice.frequency.setValueAtTime(frequency, start);
    voice.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    voice.connect(gain);
    gain.connect(ctx.destination);
    voices.add(voice);
    voice.onended = () => {
      voices.delete(voice);
      voice.disconnect();
      gain.disconnect();
    };
    voice.start(start);
    voice.stop(start + duration + 0.02);
  }

  // Soft bamboo chime pulse for subtle shinobi ambiance
  function scheduleAmbiance() {
    stopAmbianceTimer();
    if (disposed || muted || !ambianceOn || hidden() || typeof window === 'undefined') return;
    const delay = 4200 + Math.floor(Math.random() * 2600);
    ambianceTimer = window.setTimeout(() => {
      ambianceTimer = null;
      if (disposed || muted || !ambianceOn || hidden() || !context || context.state !== 'running') {
        return;
      }
      const now = context.currentTime + 0.05;
      const freq = PENTATONIC[(noteIndex * 3 + Math.floor(Math.random() * 2)) % PENTATONIC.length] ?? 440;
      noteIndex++;
      // Very quiet wind-chime pair
      tone(context, now, freq, freq * 0.996, 1.4, 0.0085, 'sine');
      if (noteIndex % 2 === 0) {
        tone(context, now + 0.42, freq * 1.5, freq * 1.495, 1.1, 0.0055, 'triangle');
      }
      scheduleAmbiance();
    }, delay);
  }

  return {
    stop,
    setMuted(value: boolean) {
      muted = value;
      if (value) {
        stop();
        stopAmbianceTimer();
      } else if (ambianceOn && context?.state === 'running') {
        scheduleAmbiance();
      }
    },
    setAmbiance(value: boolean) {
      ambianceOn = value;
      if (!value) {
        stopAmbianceTimer();
      } else if (!muted && context?.state === 'running') {
        scheduleAmbiance();
      }
    },
    async play(kind: SoundKind) {
      if (muted || disposed || typeof window === 'undefined' || hidden()) return;
      try {
        const ctx = ensureContext();
        if (!ctx) return;
        stop();
        const request = generation;
        if (ctx.state === 'suspended') await ctx.resume();
        if (request !== generation || muted || disposed || hidden() || ctx.state !== 'running') return;
        // Start gentle background chime loop once audio context is unlocked by user gesture
        if (ambianceOn && ambianceTimer === null) scheduleAmbiance();
        // Give a newly resumed mobile output a render quantum before its envelope.
        const now = ctx.currentTime + 0.04;
        switch (kind) {
          case 'attack':
            tone(ctx, now, 420, 95, 0.13, 0.055, 'triangle');
            tone(ctx, now + 0.025, 130, 65, 0.12, 0.06, 'sine');
            break;
          case 'skill':
            tone(ctx, now, 320, 760, 0.18, 0.045, 'sawtooth');
            tone(ctx, now + 0.05, 640, 220, 0.22, 0.04, 'triangle');
            break;
          case 'ultimate':
            tone(ctx, now, 180, 90, 0.35, 0.065, 'sine');
            tone(ctx, now + 0.02, 260, 880, 0.28, 0.045, 'triangle');
            tone(ctx, now + 0.14, 523.25, 1046.5, 0.36, 0.038, 'sine');
            break;
          case 'victory':
            [523.25, 659.25, 783.99, 1046.5].forEach((pitch, idx) =>
              tone(ctx, now + idx * 0.065, pitch, pitch * 1.005, 0.26, 0.032, 'triangle')
            );
            break;
          case 'upgrade':
            [392.0, 523.25, 659.25].forEach((pitch, idx) =>
              tone(ctx, now + idx * 0.055, pitch, pitch * 1.01, 0.18, 0.035, 'sine')
            );
            break;
          case 'optimize':
            [392.0, 493.88, 587.33, 783.99].forEach((pitch, idx) =>
              tone(ctx, now + idx * 0.045, pitch, pitch * 1.004, 0.2, 0.032, 'triangle')
            );
            break;
          case 'hurt':
            tone(ctx, now, 190, 62, 0.18, 0.06, 'sawtooth');
            break;
          case 'ui':
            tone(ctx, now, 620, 480, 0.055, 0.02, 'sine');
            break;
          case 'summonSR':
            [392.0, 493.88, 587.33, 783.99].forEach((pitch, i) =>
              tone(ctx, now + i * 0.065, pitch, pitch * 1.004, 0.36, 0.032, 'sine')
            );
            break;
          case 'summonSSR':
            // Golden pentatonic koto/bell fanfare
            tone(ctx, now, 146.83, 73.42, 0.32, 0.055, 'sine');
            [440.0, 587.33, 659.25, 880.0, 1174.66].forEach((pitch, i) =>
              tone(ctx, now + 0.05 + i * 0.065, pitch, pitch * 1.006, 0.44, 0.034, 'triangle')
            );
            break;
          case 'summonUR':
            // Dramatic taiko hit + prismatic layered harmonic swell
            tone(ctx, now, 130.81, 55, 0.48, 0.072, 'sine');
            tone(ctx, now + 0.03, 261.63, 130.81, 0.34, 0.042, 'triangle');
            [293.66, 440.0, 587.33, 659.25, 880.0, 1174.66, 1567.98].forEach((pitch, i) =>
              tone(ctx, now + 0.08 + i * 0.058, pitch, pitch * 1.008, 0.56, 0.032, i % 2 === 0 ? 'triangle' : 'sine')
            );
            break;
          case 'summon':
          default:
            [523.25, 659.25, 783.99].forEach((pitch, index) =>
              tone(ctx, now + index * 0.07, pitch, pitch * 1.005, 0.32, 0.035, 'sine')
            );
            break;
        }
      } catch {
        /* Audio restrictions never interrupt gameplay. */
      }
    },
    suspend() {
      stop();
      stopAmbianceTimer();
      if (context?.state === 'running') void context.suspend().catch(() => {});
    },
    dispose() {
      disposed = true;
      stop();
      stopAmbianceTimer();
      if (context && context.state !== 'closed') void context.close().catch(() => {});
      context = null;
    },
  };
}