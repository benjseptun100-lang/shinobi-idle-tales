/**
 * Gentle Japanese pentatonic chime synthesizer (Yo scale) using Web Audio API.
 * Plays softly for boss clears, chapter milestones, elemental reactions, and streak claims.
 */
type ChimeKind = 'boss' | 'chapter' | 'reaction' | 'streak';

class JapaneseChimeEngine {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public play(kind: ChimeKind, enabled: boolean): void {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Yo pentatonic frequencies (D4, E4, G4, A4, B4, D5, E5)
    const patterns: Record<ChimeKind, { notes: number[]; step: number; gain: number; decay: number }> = {
      boss: { notes: [293.66, 392.0, 440.0, 587.33], step: 0.11, gain: 0.055, decay: 0.9 },
      chapter: { notes: [329.63, 440.0, 587.33, 659.25], step: 0.14, gain: 0.048, decay: 1.15 },
      reaction: { notes: [440.0, 587.33, 659.25], step: 0.065, gain: 0.042, decay: 0.55 },
      streak: { notes: [392.0, 493.88, 587.33], step: 0.09, gain: 0.045, decay: 0.72 },
    };

    const p = patterns[kind];
    p.notes.forEach((freq, idx) => {
      try {
        const start = now + idx * p.step;
        const osc = ctx.createOscillator();
        const harmonic = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        // Soft bell overtone
        harmonic.type = 'triangle';
        harmonic.frequency.setValueAtTime(freq * 2, start);

        const harmGain = ctx.createGain();
        harmGain.gain.setValueAtTime(0.18, start);

        gainNode.gain.setValueAtTime(0.0001, start);
        gainNode.gain.exponentialRampToValueAtTime(p.gain, start + 0.018);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, start + p.decay);

        osc.connect(gainNode);
        harmonic.connect(harmGain);
        harmGain.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start(start);
        harmonic.start(start);
        osc.stop(start + p.decay + 0.05);
        harmonic.stop(start + p.decay + 0.05);
      } catch {
        // Ignore transient audio scheduling issues
      }
    });
  }
}

export const japaneseChime = new JapaneseChimeEngine();
