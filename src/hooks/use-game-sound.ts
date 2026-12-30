import { useEffect, useRef, useState } from 'react';
import { createGameSound, type SoundKind } from '@/src/lib/game-sound';

const SOUND_KEY = 'shinobi-effects-sound';
const AMBIANCE_KEY = 'shinobi-ambiance-sound';

export function useGameSound() {
  const sound = useRef<ReturnType<typeof createGameSound> | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [ambianceEnabled, setAmbianceEnabled] = useState(true);

  useEffect(() => {
    const controller = createGameSound();
    sound.current = controller;
    try {
      const active = localStorage.getItem(SOUND_KEY) !== 'off';
      const amb = localStorage.getItem(AMBIANCE_KEY) !== 'off';
      setEnabled(active);
      setAmbianceEnabled(amb);
      controller.setMuted(!active);
      controller.setAmbiance(amb);
    } catch {
      /* Device storage is optional. */
    }
    const visibility = () => {
      if (document.visibilityState === 'hidden') controller.suspend();
    };
    const pagehide = () => controller.suspend();
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', pagehide);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', pagehide);
      controller.dispose();
      sound.current = null;
    };
  }, []);

  return {
    enabled,
    ambianceEnabled,
    play: (kind: SoundKind) => {
      void sound.current?.play(kind);
    },
    stop: () => sound.current?.stop(),
    toggle: () => {
      const next = !enabled;
      setEnabled(next);
      sound.current?.setMuted(!next);
      try {
        localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
      } catch {
        /* Keep in-memory preference. */
      }
    },
    toggleAmbiance: () => {
      const next = !ambianceEnabled;
      setAmbianceEnabled(next);
      sound.current?.setAmbiance(next);
      try {
        localStorage.setItem(AMBIANCE_KEY, next ? 'on' : 'off');
      } catch {
        /* Keep in-memory preference. */
      }
    },
  };
}