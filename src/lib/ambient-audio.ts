import type { SeasonAtmosphereId } from '@/src/components/ambient-atmosphere';

class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private active = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
    }
    return this.ctx;
  }

  public start(season: SeasonAtmosphereId): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (this.active && this.filter) {
      this.applySeasonTone(season);
      return;
    }

    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.2;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.85;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 0.8);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 95;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    this.noiseSource = source;
    this.filter = filter;
    this.masterGain = gain;
    this.lfo = lfo;
    this.active = true;

    this.applySeasonTone(season);
    source.start();
    lfo.start();
  }

  private applySeasonTone(season: SeasonAtmosphereId): void {
    if (!this.ctx || !this.filter) return;
    const now = this.ctx.currentTime;
    const freq =
      season === 'snow'
        ? 640
        : season === 'embers'
          ? 240
          : season === 'lanterns'
            ? 340
            : 460;
    this.filter.frequency.setTargetAtTime(freq, now, 0.35);
    this.filter.Q.setTargetAtTime(season === 'snow' ? 1.4 : 0.8, now, 0.35);
  }

  public updateSeason(season: SeasonAtmosphereId): void {
    if (this.active) this.applySeasonTone(season);
  }

  public stop(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const g = this.masterGain;
    const src = this.noiseSource;
    const lfo = this.lfo;
    g.gain.cancelScheduledValues(now);
    g.gain.setTargetAtTime(0.0001, now, 0.18);
    this.active = false;
    window.setTimeout(() => {
      try {
        src?.stop();
        lfo?.stop();
        src?.disconnect();
        lfo?.disconnect();
        g.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    }, 450);
    this.noiseSource = null;
    this.lfo = null;
    this.filter = null;
    this.masterGain = null;
  }
}

export const ambientAudio = new AmbientSoundEngine();
