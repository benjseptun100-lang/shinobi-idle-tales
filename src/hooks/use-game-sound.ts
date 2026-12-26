import { useEffect, useRef, useState } from 'react';
import { createGameSound, type SoundKind } from '@/lib/game-sound';

const key = 'shinobi-effects-sound';
export function useGameSound() {
  const sound = useRef<ReturnType<typeof createGameSound> | null>(null);
  const [enabled, setEnabled] = useState(true);
  useEffect(() => {
    const controller = createGameSound(); sound.current = controller;
    try { const active = localStorage.getItem(key) !== 'off'; setEnabled(active); controller.setMuted(!active); } catch { /* Device storage is optional. */ }
    const visibility = () => { if (document.visibilityState === 'hidden') controller.suspend(); };
    const pagehide = () => controller.suspend();
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', pagehide);
    return () => { document.removeEventListener('visibilitychange', visibility); window.removeEventListener('pagehide', pagehide); controller.dispose(); sound.current = null; };
  }, []);
  return {
    enabled,
    play: (kind: SoundKind) => { void sound.current?.play(kind); },
    stop: () => sound.current?.stop(),
    toggle: () => { const next = !enabled; setEnabled(next); sound.current?.setMuted(!next); try { localStorage.setItem(key, next ? 'on' : 'off'); } catch { /* Keep the in-memory preference. */ } },
  };
}