import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/src/components/auth-provider";
import { loadCloudSave, syncUserDocuments } from "@/src/lib/cloud-sync";
import { createGameState, type GameState } from "@/src/lib/game";
import { chooseAccountSave, parseSave, saveKey, type GameSave } from "@/src/lib/game-save";
import { restoreIdle } from "@/src/lib/rpg";
import {
  createActionRuntime,
  executeGameAction,
  initialActionResult,
  type ActionResult,
  type GameAction,
} from "@/src/lib/game-actions";

const CLOUD_SYNC_DEBOUNCE_MS = 45_000;
const MY_GUILD_STORAGE_KEY = "shinobi-local-my-guild-v1";

function readLocal(userId: string | null): GameSave | null {
  try {
    const text = localStorage.getItem(saveKey(userId));
    return text ? parseSave(JSON.parse(text)) : null;
  } catch {
    return null;
  }
}

function readGuildId(): string {
  try {
    return localStorage.getItem(MY_GUILD_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function useGameProgress() {
  const { user, authReady } = useAuth();
  const [state, setState] = useState<GameState>(createGameState);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("Chargement de la sauvegarde…");
  const [lastSyncError, setLastSyncError] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [clock, setClock] = useState(() => createActionRuntime(0));
  const [cloudLoadAttempt, setCloudLoadAttempt] = useState(0);

  const result = useRef<ActionResult>(initialActionResult(0));
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const queued = useRef(0);
  const cloudDirtyRef = useRef(false);
  const cloudTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cloudSyncingRef = useRef(false);
  const loadedUidRef = useRef<string | null>(null);
  const activeUidRef = useRef<string | null>(null);
  const hydratedUidRef = useRef<string | null | undefined>(undefined);

  // Unverified accounts keep playing as guests; no account save is written yet.
  activeUidRef.current = user?.emailVerified ? user.uid : null;

  const pushToCloud = useCallback(
    async (force = false): Promise<boolean> => {
      if (!user || !user.emailVerified) return false;
      if (hydratedUidRef.current !== user.uid || activeUidRef.current !== user.uid) return false;
      if (cloudSyncingRef.current) return false;
      if (!force && !cloudDirtyRef.current) return false;

      cloudSyncingRef.current = true;
      setIsSyncing(true);
      setLastSyncError("");
      cloudDirtyRef.current = false;
      setStatus("Synchronisation cloud…");
      try {
        const snapshot: GameSave = {
          version: 1,
          savedAt: result.current.serverNow || Date.now(),
          state: result.current.state,
        };
        await syncUserDocuments(user, snapshot, readGuildId());
        setStatus(`Cloud synchronisé · ${new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`);
        return true;
      } catch {
        cloudDirtyRef.current = true;
        setLastSyncError("Cloud indisponible · sauvegarde locale active");
        setStatus("Cloud indisponible · sauvegarde locale active");
        return false;
      } finally {
        cloudSyncingRef.current = false;
        setIsSyncing(false);
      }
    },
    [user]
  );

  const scheduleCloudSync = useCallback(() => {
    if (!user || !user.emailVerified) return;
    cloudDirtyRef.current = true;
    if (cloudTimerRef.current) return;
    cloudTimerRef.current = setTimeout(() => {
      cloudTimerRef.current = null;
      void pushToCloud(false);
    }, CLOUD_SYNC_DEBOUNCE_MS);
  }, [pushToCloud, user]);

  useEffect(() => {
    return () => {
      if (cloudTimerRef.current) {
        clearTimeout(cloudTimerRef.current);
        cloudTimerRef.current = null;
      }
    };
  }, []);

  const perform = useCallback(
    async (action: GameAction): Promise<ActionResult | null> => {
      const actionUid = activeUidRef.current;
      if (hydratedUidRef.current !== actionUid) return null;
      if (queued.current >= 10) return null;
      queued.current++;
      if (action.type !== "sync") setBusy(true);

      const work = queue.current
        .catch(() => {})
        .then(async () => {
          if (activeUidRef.current !== actionUid || hydratedUidRef.current !== actionUid) return null;
          try {
            const next = executeGameAction(
              result.current.state,
              result.current.runtime,
              action,
              Date.now()
            );
            const storageKey = saveKey(actionUid);
            try {
              localStorage.setItem(
                storageKey,
                JSON.stringify({ version: 1, savedAt: next.serverNow, state: next.state })
              );
            } catch {
              // Optional localStorage
            }
            result.current = next;
            setState(next.state);
            setClock(next.runtime);
            setReady(true);
            if (!activeUidRef.current) {
              setStatus("Sauvegarde locale active");
            }
            if (action.type !== "sync") {
              scheduleCloudSync();
            }
            return next;
          } catch {
            setStatus("Stockage de l’appareil indisponible");
            return null;
          }
        });

      queue.current = work;
      try {
        return (await work) as ActionResult | null;
      } finally {
        queued.current--;
        if (queued.current === 0) setBusy(false);
      }
    },
    [scheduleCloudSync]
  );

  // Initial local load
  useEffect(() => {
    const guest = readLocal(null);
    const now = Date.now();
    result.current = {
      state: guest ? restoreIdle(guest.state, guest.savedAt, now) : createGameState(),
      runtime: createActionRuntime(now),
      message: "",
      serverNow: now,
    };
    setState(result.current.state);
    setClock(result.current.runtime);
    setStatus("Sauvegarde locale active");
    setReady(true);
  }, []);

  // Cloud load & merge once per authenticated verified user
  useEffect(() => {
    if (!authReady) return;
    if (cloudTimerRef.current) {
      clearTimeout(cloudTimerRef.current);
      cloudTimerRef.current = null;
    }
    if (!user || !user.emailVerified) {
      loadedUidRef.current = null;
      cloudDirtyRef.current = false;
      const guest = readLocal(null);
      const now = Date.now();
      result.current = {
        state: guest ? restoreIdle(guest.state, guest.savedAt, now) : createGameState(),
        runtime: createActionRuntime(now), message: "", serverNow: now,
      };
      hydratedUidRef.current = null;
      setState(result.current.state);
      setClock(result.current.runtime);
      setReady(true);
      setStatus(user ? "Sauvegarde locale active · vérifiez votre e-mail pour activer le cloud" : "Sauvegarde locale active");
      return;
    }
    if (loadedUidRef.current === user.uid) return;
    hydratedUidRef.current = undefined;
    cloudDirtyRef.current = false;
    setLastSyncError("");
    setReady(false);

    let cancelled = false;
    (async () => {
      setStatus("Chargement de la sauvegarde cloud…");
      const now = Date.now();
      const localSave = readLocal(user.uid);
      const guestSave = readLocal(null);
      let cloudSave: GameSave | null = null;
      try {
        cloudSave = await loadCloudSave(user.uid);
      } catch {
        if (!cancelled) {
          const message = "Chargement du compte impossible · reconnectez-vous au réseau ou relancez la synchronisation";
          setLastSyncError(message);
          setStatus(message);
        }
        return;
      }
      if (cancelled) return;

      const best = chooseAccountSave(localSave, guestSave, cloudSave);
      if (best) {
        const restoredState = restoreIdle(best.state, Math.min(best.savedAt, now), now);
        const nextRuntime = createActionRuntime(now);
        result.current = {
          state: restoredState,
          runtime: nextRuntime,
          message: "",
          serverNow: now,
        };
        try {
          localStorage.setItem(
            saveKey(user.uid),
            JSON.stringify({ version: 1, savedAt: now, state: restoredState })
          );
        } catch {
          // Optional
        }
        setState(restoredState);
        setClock(nextRuntime);
      } else {
        result.current = { state: createGameState(), runtime: createActionRuntime(now), message: "", serverNow: now };
        setState(result.current.state);
        setClock(result.current.runtime);
      }
      hydratedUidRef.current = user.uid;
      loadedUidRef.current = user.uid;
      setReady(true);

      if (!cloudSave || (localSave && localSave.savedAt > cloudSave.savedAt)) {
        cloudDirtyRef.current = true;
        await pushToCloud(true);
      } else {
        setStatus("Cloud connecté et à jour");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, cloudLoadAttempt, pushToCloud, user]);

  useEffect(() => {
    const retry = () => setCloudLoadAttempt(attempt => attempt + 1);
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, []);

  const sync = useCallback(async () => {
    await perform({ type: "sync" });
  }, [perform]);

  const syncCloudNow = useCallback(async () => {
    if (user?.emailVerified && hydratedUidRef.current !== user.uid) {
      setCloudLoadAttempt(attempt => attempt + 1);
      return false;
    }
    await perform({ type: "sync" });
    return await pushToCloud(true);
  }, [perform, pushToCloud, user]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!queued.current && document.visibilityState !== "hidden") {
        void sync();
      }
    }, 1000);
    const flush = () => {
      if (document.visibilityState === "hidden" && !queued.current) {
        void sync();
        if (cloudDirtyRef.current) {
          void pushToCloud(false);
        }
      }
    };
    document.addEventListener("visibilitychange", flush);
    window.addEventListener("pagehide", flush);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", flush);
      window.removeEventListener("pagehide", flush);
    };
  }, [pushToCloud, sync]);

  const importSave = useCallback(
    (save: GameSave) => {
      if (hydratedUidRef.current !== activeUidRef.current) return;
      const now = Date.now();
      const restoredState = restoreIdle(save.state, Math.min(save.savedAt, now), now);
      const nextRuntime = createActionRuntime(now);
      const next: ActionResult = {
        state: restoredState,
        runtime: nextRuntime,
        message: "Sauvegarde importée avec succès !",
        serverNow: now,
      };
      try {
        localStorage.setItem(
          saveKey(activeUidRef.current),
          JSON.stringify({ version: 1, savedAt: now, state: restoredState })
        );
      } catch {
        // Optional localStorage
      }
      result.current = next;
      setState(restoredState);
      setClock(nextRuntime);
      setStatus("Sauvegarde importée");
      setReady(true);
      scheduleCloudSync();
    },
    [scheduleCloudSync]
  );

  return {
    state,
    runtime: clock,
    act: perform,
    ready: ready && authReady && hydratedUidRef.current === activeUidRef.current,
    busy,
    userId: user?.uid ?? null,
    status,
    lastSyncError,
    isSyncing,
    sync,
    syncCloudNow,
    importSave,
  };
}
