import { useEffect, useMemo, useState } from 'react';
import { Dumbbell, Sparkles, UserMinus, UserPlus } from 'lucide-react';
import benchCampBannerAsset from "@/src/assets/images/bench_camp_banner_1798922454441.jpg.asset.json";
const benchCampBanner = benchCampBannerAsset.url;
import { Button } from '@/src/components/ui/button';
import { ninjaPortraits } from '@/src/components/ninja-portrait';
import type { GameState } from '@/src/lib/game';
import { getDispatchedNinjaIds } from '@/src/lib/expeditions';
import {
  MAX_BENCH_SLOTS,
  getBenchSecondsPerLevel,
  getBenchSlotProgress,
  type BenchTrainingState,
} from '@/src/lib/bench-training';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';

export function BenchTrainingPanel({
  state,
  bench,
  onBenchChange,
  act,
  busy,
  notify,
  onSound,
  onGoSummon,
}: {
  state: GameState;
  bench: BenchTrainingState;
  onBenchChange: (next: BenchTrainingState) => void;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (msg: string) => void;
  onSound: (kind: 'upgrade' | 'victory' | 'ui') => void;
  onGoSummon: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const dojoLevel = state.rpg.buildings.dojo ?? 1;
  const secPerLevel = getBenchSecondsPerLevel(dojoLevel);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeTeamIds = useMemo(
    () => new Set(state.ninjas.slice(0, 4).map((n) => n.id)),
    [state.ninjas]
  );
  const dispatchedIds = useMemo(() => getDispatchedNinjaIds(state), [state]);
  const assignedIds = useMemo(
    () => new Set(bench.slots.map((s) => s.ninjaId)),
    [bench.slots]
  );

  // Clean candidates: owned ninjas not in active team, not on expedition, not already training
  const availableBench = useMemo(
    () =>
      state.ninjas
        .filter(
          (n) =>
            !activeTeamIds.has(n.id) &&
            !dispatchedIds.has(n.id) &&
            !assignedIds.has(n.id)
        )
        .sort((a, b) => a.level - b.level),
    [state.ninjas, activeTeamIds, dispatchedIds, assignedIds]
  );

  const activeSlots = useMemo(
    () =>
      bench.slots
        .map((slot) => {
          const ninja = state.ninjas.find((n) => n.id === slot.ninjaId);
          if (!ninja) return null;
          const progress = getBenchSlotProgress(slot, dojoLevel, now);
          return { slot, ninja, progress };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [bench.slots, state.ninjas, dojoLevel, now]
  );

  const totalReadyLevels = activeSlots.reduce(
    (sum, s) => sum + s.progress.levelsReady,
    0
  );

  const handleAssignAuto = () => {
    const freeCount = MAX_BENCH_SLOTS - bench.slots.length;
    if (freeCount <= 0 || availableBench.length === 0) return;
    const toAdd = availableBench.slice(0, freeCount).map((n) => ({
      ninjaId: n.id,
      startedAt: Date.now(),
    }));
    onBenchChange({ slots: [...bench.slots, ...toAdd] });
    onSound('ui');
    notify(
      `${toAdd.length} réserviste${toAdd.length > 1 ? 's' : ''} envoyé${toAdd.length > 1 ? 's' : ''} au camp d’entraînement !`
    );
  };

  const handleAssignOne = (ninjaId: number) => {
    if (bench.slots.length >= MAX_BENCH_SLOTS) return;
    onBenchChange({
      slots: [...bench.slots, { ninjaId, startedAt: Date.now() }],
    });
    onSound('ui');
  };

  const handleRemove = (ninjaId: number) => {
    onBenchChange({
      slots: bench.slots.filter((s) => s.ninjaId !== ninjaId),
    });
    onSound('ui');
  };

  const handleClaimSlot = async (ninjaId: number, levels: number) => {
    if (levels < 1 || busy) return;
    const res = await act({ type: 'bench-train-claim', ninjaId, levels });
    if (res) {
      onBenchChange({
        slots: bench.slots.map((s) =>
          s.ninjaId === ninjaId ? { ...s, startedAt: Date.now() } : s
        ),
      });
      onSound('upgrade');
      if (res.message) notify(res.message);
    }
  };

  const handleClaimAll = async () => {
    const ready = activeSlots.filter((s) => s.progress.levelsReady > 0);
    if (ready.length === 0 || busy) return;
    let totalGained = 0;
    const nextSlots = [...bench.slots];
    for (const entry of ready) {
      const res = await act({
        type: 'bench-train-claim',
        ninjaId: entry.ninja.id,
        levels: entry.progress.levelsReady,
      });
      if (res) {
        totalGained += entry.progress.levelsReady;
        const idx = nextSlots.findIndex((s) => s.ninjaId === entry.ninja.id);
        if (idx >= 0) {
          nextSlots[idx] = { ...nextSlots[idx], startedAt: Date.now() };
        }
      }
    }
    onBenchChange({ slots: nextSlots });
    if (totalGained > 0) {
      onSound('victory');
      notify(`Campement récolté : +${totalGained} niveau${totalGained > 1 ? 'x' : ''} gagné${totalGained > 1 ? 's' : ''} !`);
    }
  };

  const formatTimer = (sec: number) => {
    if (sec <= 0) return 'Prêt';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
  };

  return (
    <section className="bench-panel" aria-label="Campement d’entraînement des réservistes">
      <div className="panel-art-banner is-gold">
        <img src={benchCampBanner} alt="" className="panel-art-banner-img" loading="lazy" decoding="async" aria-hidden="true" />
        <div className="panel-art-banner-scrim" aria-hidden="true" />
        <div className="panel-art-banner-content">
          <div>
            <span className="eyebrow">
              <Dumbbell size={12} /> Campement des Réservistes
            </span>
            <h2>Entraînement passif hors équipe</h2>
            <p className="panel-art-banner-sub">
              Placez jusqu’à {MAX_BENCH_SLOTS} ninjas : +1 niv. toutes les {secPerLevel} s (Dojo Niv. {dojoLevel}).
            </p>
          </div>
        </div>
      </div>
      <div className="bench-head-actions">
          {bench.slots.length < MAX_BENCH_SLOTS && availableBench.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={handleAssignAuto}
            >
              <UserPlus size={13} />
              Assigner auto
            </Button>
          )}
          {totalReadyLevels > 0 && (
            <Button size="sm" disabled={busy} onClick={() => void handleClaimAll()}>
              <Sparkles size={13} />
              Récolter (+{totalReadyLevels} niv.)
            </Button>
          )}
        </div>

      {state.ninjas.length <= 4 ? (
        <div className="bench-empty">
          <p>
            Tous vos shinobis sont dans votre équipe active (4/4). Invoquez un
            nouveau compagnon pour ouvrir l’entraînement passif des réservistes.
          </p>
          <Button size="sm" variant="outline" onClick={onGoSummon}>
            Aller aux Invocations
          </Button>
        </div>
      ) : (
        <>
          <div className="bench-slots-grid">
            {Array.from({ length: MAX_BENCH_SLOTS }, (_, idx) => {
              const entry = activeSlots[idx];
              if (!entry) {
                const candidate = availableBench[0];
                return (
                  <div key={`empty-${idx}`} className="bench-slot is-empty">
                    <span className="bench-slot-idx">Emplacement {idx + 1}</span>
                    {candidate ? (
                      <>
                        <small>Libre · prêt à former</small>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() => handleAssignOne(candidate.id)}
                        >
                          <UserPlus size={12} />
                          Former {candidate.name}
                        </Button>
                      </>
                    ) : (
                      <small>Aucun réserviste libre</small>
                    )}
                  </div>
                );
              }
              const { ninja, progress } = entry;
              return (
                <div
                  key={ninja.id}
                  className={`bench-slot ${progress.levelsReady > 0 ? 'is-ready' : ''}`}
                >
                  <div className="bench-slot-top">
                    <img
                      src={ninjaPortraits[ninja.portrait] ?? ninjaPortraits[0]}
                      alt={ninja.name}
                      className="bench-avatar"
                    />
                    <div className="bench-info">
                      <strong>{ninja.name}</strong>
                      <small>
                        Niv. {ninja.level} · {ninja.element}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="bench-remove-btn"
                      aria-label={`Retirer ${ninja.name} du campement`}
                      onClick={() => handleRemove(ninja.id)}
                    >
                      <UserMinus size={13} />
                    </button>
                  </div>

                  <div className="bench-progress-meta">
                    <span>
                      {progress.levelsReady > 0
                        ? `+${progress.levelsReady} niveau${progress.levelsReady > 1 ? 'x' : ''} prêt${progress.levelsReady > 1 ? 's' : ''}`
                        : `Prochain niveau : ${formatTimer(progress.remainingSec)}`}
                    </span>
                    <strong>{progress.pct}%</strong>
                  </div>
                  <div className="bench-track" aria-hidden="true">
                    <i style={{ width: `${progress.pct}%` }} />
                  </div>

                  {progress.levelsReady > 0 && (
                    <Button
                      size="sm"
                      className="bench-claim-btn"
                      disabled={busy}
                      onClick={() =>
                        void handleClaimSlot(ninja.id, progress.levelsReady)
                      }
                    >
                      <Sparkles size={12} />
                      Récolter +{progress.levelsReady} niv.
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
