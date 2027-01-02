export type IntroTrackId = 'taiko_dawn' | 'torii_storm' | 'midnight_blade';

export type IntroTrackDef = {
  id: IntroTrackId;
  title: string;
  bpm: number;
  mood: string;
  scaleHz: number[];
  pulseGain: number;
};

export const INTRO_SOUNDTRACK_SUGGESTIONS: IntroTrackDef[] = [
  {
    id: 'taiko_dawn',
    title: 'Taiko de l’Aube',
    bpm: 112,
    mood: 'Percussions cérémonielles et quintes dorées',
    scaleHz: [220, 261.63, 293.66, 329.63, 392, 440, 523.25],
    pulseGain: 0.14,
  },
  {
    id: 'torii_storm',
    title: 'Éclairs du Torii',
    bpm: 128,
    mood: 'Rythme nerveux, nappes azur et impacts rapides',
    scaleHz: [246.94, 293.66, 329.63, 369.99, 440, 493.88, 587.33],
    pulseGain: 0.16,
  },
  {
    id: 'midnight_blade',
    title: 'Lame de Minuit',
    bpm: 96,
    mood: 'Tension feutrée, cloches et souffles de vent',
    scaleHz: [196, 233.08, 261.63, 293.66, 349.23, 392, 466.16],
    pulseGain: 0.12,
  },
];

const INTRO_TRACK_KEY = 'shinobi-intro-track-v1';

export function loadIntroTrackId(): IntroTrackId {
  try {
    const raw = localStorage.getItem(INTRO_TRACK_KEY);
    if (raw === 'taiko_dawn' || raw === 'torii_storm' || raw === 'midnight_blade') return raw;
    return 'taiko_dawn';
  } catch {
    return 'taiko_dawn';
  }
}

export function saveIntroTrackId(id: IntroTrackId): void {
  try {
    localStorage.setItem(INTRO_TRACK_KEY, JSON.stringify(id));
  } catch {
    // Ignore storage issues
  }
}

type ActiveScoreHandle = {
  stop: (fadeMs?: number) => void;
};

function playTaiko(ctx: AudioContext, dest: AudioNode, time: number, freq: number, gainPeak: number, dur: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, time);
  osc.frequency.exponentialRampToValueAtTime(Math.max(38, freq * 0.42), time + dur);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(gainPeak, time + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + dur + 0.03);
}

function playPluck(ctx: AudioContext, dest: AudioNode, time: number, freq: number, gainPeak: number, dur: number) {
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, time);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 4.5, time);
  filter.frequency.exponentialRampToValueAtTime(freq * 1.4, time + dur);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(gainPeak, time + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + dur + 0.04);
}

function playWhoosh(ctx: AudioContext, dest: AudioNode, time: number, dur: number, peak: number, startHz: number, endHz: number) {
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(startHz, time);
  filter.frequency.exponentialRampToValueAtTime(endHz, time + dur);
  filter.Q.value = 1.6;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(peak, time + dur * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  src.start(time);
  src.stop(time + dur + 0.02);
}

/**
 * Starts a synchronized rhythmic Web Audio soundtrack & logo animation SFX cues.
 * Returns a stop handle to cleanly release timers and audio context on skip/unmount.
 */
export function startIntroSoundtrack(trackId: IntroTrackId): ActiveScoreHandle {
  if (typeof window === 'undefined') return { stop: () => {} };
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return { stop: () => {} };

  const track = INTRO_SOUNDTRACK_SUGGESTIONS.find((t) => t.id === trackId) ?? INTRO_SOUNDTRACK_SUGGESTIONS[0];
  let ctx: AudioContext | null = null;
  try {
    ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  } catch {
    return { stop: () => {} };
  }

  const now = ctx.currentTime + 0.04;
  const beat = 60 / track.bpm;

  // Master gain for smooth fade-in on intro open and fade-out on close
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  masterGain.gain.linearRampToValueAtTime(1, now + 0.55);
  masterGain.connect(ctx.destination);

  // --- Synchronized Logo Animation SFX Cues (matching ShinobiLogoMark timings) ---
  // 0.00s: Chakra bloom swell
  playWhoosh(ctx, masterGain, now, 0.55, 0.06, 260, 1400);
  // 0.24s: Dual shockwave ripple taiko hit
  playTaiko(ctx, masterGain, now + 0.24, 118, track.pulseGain * 1.15, 0.42);
  // 0.72s: Ink-brush stroke-draw sweep
  playWhoosh(ctx, masterGain, now + 0.72, 0.42, 0.055, 1800, 420);
  playPluck(ctx, masterGain, now + 0.76, track.scaleHz[2] ?? 293.66, 0.06, 0.45);
  // 1.08s: Torii spring rise chime
  playPluck(ctx, masterGain, now + 1.08, track.scaleHz[4] ?? 392, 0.075, 0.65);
  playTaiko(ctx, masterGain, now + 1.08, 92, track.pulseGain, 0.36);
  // 1.45s: Metallic sheen sweep shimmer
  playWhoosh(ctx, masterGain, now + 1.45, 0.34, 0.05, 900, 4200);
  playPluck(ctx, masterGain, now + 1.48, track.scaleHz[5] ?? 440, 0.055, 0.4);
  // 1.75s: "SHINOBI" wordmark heroic reveal chord
  playTaiko(ctx, masterGain, now + 1.75, 132, track.pulseGain * 1.35, 0.62);
  playPluck(ctx, masterGain, now + 1.75, track.scaleHz[0] ?? 220, 0.07, 1.1);
  playPluck(ctx, masterGain, now + 1.77, track.scaleHz[4] ?? 392, 0.065, 1.15);
  playPluck(ctx, masterGain, now + 1.79, track.scaleHz[6] ?? 523.25, 0.05, 1.25);

  // --- Rhythmic Taiko & Pentatonic Ostinato Loop (approx 9 seconds) ---
  const patternSteps = 16;
  const stepDur = beat / 2;
  for (let i = 0; i < patternSteps; i++) {
    const t = now + 2.1 + i * stepDur;
    if (i % 4 === 0) {
      playTaiko(ctx, masterGain, t, 108, track.pulseGain * 0.9, 0.32);
    } else if (i % 4 === 2) {
      playTaiko(ctx, masterGain, t, 82, track.pulseGain * 0.65, 0.24);
    } else if (i % 2 === 1 && track.id === 'torii_storm') {
      playTaiko(ctx, masterGain, t, 155, track.pulseGain * 0.38, 0.12);
    }

    if (i % 2 === 0 || track.id === 'torii_storm') {
      const noteIdx = (i * 2 + (track.id === 'midnight_blade' ? 1 : 0)) % track.scaleHz.length;
      const freq = track.scaleHz[noteIdx] ?? 329.63;
      playPluck(ctx, masterGain, t, freq, 0.042, stepDur * 1.45);
    }
  }

  let closed = false;
  let closeTimer: number | null = null;
  const closeNow = () => {
    if (closeTimer !== null) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    try {
      void ctx?.close().catch(() => {});
    } catch {
      // Already closed
    }
    ctx = null;
  };
  return {
    stop: (fadeMs = 0) => {
      if (closed) return;
      closed = true;
      if (ctx && fadeMs > 0) {
        try {
          const t = ctx.currentTime;
          masterGain.gain.cancelScheduledValues(t);
          masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), t);
          masterGain.gain.linearRampToValueAtTime(0.0001, t + fadeMs / 1000);
          closeTimer = window.setTimeout(closeNow, fadeMs + 40);
          return;
        } catch {
          // Fallback to immediate close
        }
      }
      closeNow();
    },
  };
}
