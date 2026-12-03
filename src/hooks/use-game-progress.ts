import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { createGameState, type GameState } from '@/lib/game';
import { chooseSave, parseSave, saveKey, type GameSave } from '@/lib/game-save';
import { restoreIdle } from '@/lib/rpg';

function readLocal(userId: string | null): GameSave | null {
  try { const text = localStorage.getItem(saveKey(userId)); return text ? parseSave(JSON.parse(text)) : null; } catch { return null; }
}
export function useGameProgress() {
  const [state, setState] = useState<GameState>(createGameState);
  const [ready, setReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [status, setStatus] = useState('Chargement de la sauvegarde…');
  const current = useRef<GameSave | null>(null);
  const loadedFor = useRef<string | null | undefined>(undefined);
  const syncedAt = useRef(0);
  const attemptedState = useRef<string | null>(null);
  const currentState = useRef<string | null>(null);
  const syncing = useRef(false);
  const loading = useRef(false);
  const epoch = useRef(0);

  useEffect(() => {
    const local = readLocal(null);
    if (local) setState(restoreIdle(local.state, local.savedAt, Date.now()));
    current.current = local;
    setReady(true);
    setStatus('Sauvegarde sur cet appareil');
    let active = true;
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) { setStatus('Sauvegarde sur cet appareil'); return; }
      setUserId(data.session?.user.id ?? null);
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'INITIAL_SESSION') setUserId(session?.user.id ?? null);
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!ready || loadedFor.current === userId) return;
    loadedFor.current = userId;
    const generation = ++epoch.current;
    syncedAt.current = 0;
    attemptedState.current = null;
    currentState.current = null;
    if (!userId) {
      loading.current = false;
      const guest = readLocal(null);
      if (guest) { current.current = guest; setState(restoreIdle(guest.state, guest.savedAt, Date.now())); }
      else { current.current = null; setState(createGameState()); }
      setStatus('Sauvegarde sur cet appareil');
      return;
    }
    setReady(false);
    loading.current = true;
    const accountLocal = readLocal(userId);
    current.current = accountLocal;
    setState(accountLocal ? restoreIdle(accountLocal.state, accountLocal.savedAt, Date.now()) : createGameState());
    setStatus('Restauration de votre aventure…');
    void (async () => {
      try {
        const { data, error } = await supabase.from('game_progress').select('progress').eq('user_id', userId).maybeSingle();
        if (error) throw error;
        if (epoch.current !== generation) return;
        const cloud = parseSave(data?.progress);
        const local = readLocal(userId);
        const chosen = chooseSave(local, cloud) ?? readLocal(null);
        if (chosen) { current.current = chosen; setState(restoreIdle(chosen.state, chosen.savedAt, Date.now())); }
        else { current.current = null; setState(createGameState()); }
        syncedAt.current = cloud?.savedAt ?? 0;
        attemptedState.current = cloud ? JSON.stringify(cloud.state) : null;
        setStatus('Sauvegarde Cloud active');
      } catch {
        if (epoch.current !== generation) return;
        const local = readLocal(userId);
        if (local) { current.current = local; setState(restoreIdle(local.state, local.savedAt, Date.now())); }
        else { current.current = null; setState(createGameState()); }
        setStatus('Cloud indisponible · Sauvegarde sur cet appareil');
      } finally { if (epoch.current === generation) { loading.current = false; setReady(true); } }
    })();
  }, [userId, ready]);

  useEffect(() => {
    if (!ready || loading.current) return;
    const save: GameSave = { version: 1, savedAt: Date.now(), state };
    current.current = save;
    currentState.current = JSON.stringify(state);
    try {
      localStorage.setItem(saveKey(userId), JSON.stringify(save));
      if (!userId) setStatus('Sauvegarde sur cet appareil');
    } catch { setStatus('Stockage de l’appareil indisponible'); }
  }, [state, ready, userId]);

  const sync = useCallback(async () => {
    const save = current.current;
    const stateKey = currentState.current;
    if (!userId || !ready || !save || !stateKey || attemptedState.current === stateKey || syncedAt.current >= save.savedAt || syncing.current) return;
    const generation = epoch.current;
    syncing.current = true;
    try {
      const { data: accepted, error } = await supabase.rpc('save_progress', { p: save as unknown as NonNullable<Json> });
      if (error) throw error;
      if (!accepted) { if (epoch.current === generation) { attemptedState.current = stateKey; syncedAt.current = save.savedAt; setStatus('Sauvegarde Cloud refusée · Progression gardée sur cet appareil'); } return; }
      if (epoch.current === generation) { attemptedState.current = stateKey; syncedAt.current = save.savedAt; setStatus('Sauvegarde Cloud active'); }
    } catch { if (epoch.current === generation) setStatus('Cloud indisponible · Sauvegarde sur cet appareil'); }
    finally { syncing.current = false; }
  }, [userId, ready]);
  useEffect(() => {
    const timer = setInterval(() => void sync(), 3000);
    const flush = () => { if (document.visibilityState === 'hidden') void sync(); };
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', sync);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', flush); window.removeEventListener('pagehide', sync); };
  }, [sync]);
  return { state, setState, ready, userId, status, sync };
}