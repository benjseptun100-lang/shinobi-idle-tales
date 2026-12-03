import { useCallback, useEffect, useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { createGameState, type GameState } from '@/lib/game';
import { parseSave, saveKey, type GameSave } from '@/lib/game-save';
import { restoreIdle } from '@/lib/rpg';
import { createActionRuntime, executeGameAction, initialActionResult, type ActionResult, type GameAction } from '@/lib/game-actions';
import { gameAction } from '@/utils/game.functions';
import { getPaymentEnvironment } from '@/lib/payments';

function readGuest(): GameSave | null {
  try { const text = localStorage.getItem(saveKey(null)); return text ? parseSave(JSON.parse(text)) : null; } catch { return null; }
}
export function useGameProgress() {
  const [state, setState] = useState<GameState>(createGameState);
  const [ready, setReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [status, setStatus] = useState('Chargement de la sauvegarde…');
  const [busy, setBusy] = useState(false);
  const [clock, setClock] = useState(() => createActionRuntime(0));
  const result = useRef<ActionResult>(initialActionResult(0));
  const identity = useRef<string | null | undefined>(undefined);
  const epoch = useRef(0);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const queued = useRef(0);
  const invoke = useServerFn(gameAction);

  const perform = useCallback(async (action: GameAction): Promise<ActionResult | null> => {
    const id = identity.current;
    if (id === undefined || queued.current >= 10) return null;
    const generation = epoch.current;
    queued.current++;
    if (action.type !== 'sync') setBusy(true);
    const requestId = crypto.randomUUID();
    const work = queue.current.catch(() => {}).then(async () => {
      if (epoch.current !== generation || identity.current !== id) return null;
      try {
        let next: ActionResult;
        if (id) {
          const input = { data: { action, requestId, environment: getPaymentEnvironment() } };
          try { next = await invoke(input); }
          catch { next = await invoke(input); } // Same request ID: an ambiguous response never duplicates rewards.
        } else {
          next = executeGameAction(result.current.state, result.current.runtime, action, Date.now());
          try { localStorage.setItem(saveKey(null), JSON.stringify({ version: 1, savedAt: next.serverNow, state: next.state })); } catch { /* Optional storage. */ }
        }
        if (epoch.current !== generation || identity.current !== id) return null;
        result.current = next; setState(next.state); setClock(next.runtime); setReady(true);
        setStatus(id ? 'Progression vérifiée dans le Cloud' : 'Sauvegarde sur cet appareil');
        return next;
      } catch {
        if (epoch.current === generation) setStatus(id ? 'Cloud indisponible · Actions connectées en attente' : 'Stockage de l’appareil indisponible');
        return null;
      }
    });
    queue.current = work;
    try { return await work; }
    finally { queued.current--; if (queued.current === 0) setBusy(false); }
  }, [invoke]);

  useEffect(() => {
    let active = true;
    const transition = (id: string | null) => {
      if (!active || identity.current === id) return;
      identity.current = id; epoch.current++; setUserId(id); setReady(false);
      // Connected players never restore or import device/guest balances.
      const guest = id ? null : readGuest();
      const now = Date.now();
      result.current = { state: guest ? restoreIdle(guest.state, guest.savedAt, now) : createGameState(), runtime: createActionRuntime(now), message: '', serverNow: now };
      setState(result.current.state);
      setClock(result.current.runtime);
      setStatus(id ? 'Restauration de votre aventure…' : 'Sauvegarde sur cet appareil');
      if (!id) setReady(true);
      else void perform({ type: 'sync' });
    };
    void supabase.auth.getSession().then(({ data }) => transition(data.session?.user.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (['SIGNED_IN', 'SIGNED_OUT', 'INITIAL_SESSION'].includes(event)) transition(session?.user.id ?? null);
    });
    return () => { active = false; epoch.current++; identity.current = undefined; data.subscription.unsubscribe(); };
  }, [perform]);

  const sync = useCallback(async () => { await perform({ type: 'sync' }); }, [perform]);
  useEffect(() => {
    const timer = setInterval(() => { if (!queued.current && document.visibilityState !== 'hidden') void sync(); }, userId ? 3000 : 1000);
    const flush = () => { if (document.visibilityState === 'hidden' && !queued.current) void sync(); };
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', flush);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', flush); window.removeEventListener('pagehide', flush); };
  }, [sync, userId]);
  return { state, runtime: clock, act: perform, ready, busy, userId, status, sync };
}
