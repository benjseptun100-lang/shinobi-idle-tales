import { useEffect, useRef, useState } from 'react';
import { Music, Play, Sparkles, Zap } from 'lucide-react';
import rhythmSealsBannerAsset from "@/src/assets/images/rhythm_seals_banner_1798922454539.jpg.asset.json";
const rhythmSealsBanner = rhythmSealsBannerAsset.url;
import { Button } from '@/src/components/ui/button';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';

const SEALS = [
  { id: 0, kanji: '火', label: 'Feu', tone: 'crimson' },
  { id: 1, kanji: '雷', label: 'Foudre', tone: 'azure' },
  { id: 2, kanji: '風', label: 'Vent', tone: 'jade' },
  { id: 3, kanji: '土', label: 'Terre', tone: 'amber' },
] as const;

const TOTAL_BEATS = 8;

export function RhythmSealsPanel({
  act,
  busy,
  notify,
  onSound,
}: {
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (msg: string) => void;
  onSound: (kind: 'ui' | 'upgrade' | 'victory' | 'attack') => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [targetSeal, setTargetSeal] = useState(0);
  const [beat, setBeat] = useState(0);
  const [cursor, setCursor] = useState(0); // 0..100
  const [hits, setHits] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [lastResult, setLastResult] = useState<{ hits: number; chakra: number; gold: number } | null>(null);
  const dirRef = useRef(1);
  const tappedThisBeatRef = useRef(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setCursor((prev) => {
        const next = prev + dirRef.current * 4.5;
        if (next >= 100) {
          dirRef.current = -1;
          return 100;
        }
        if (next <= 0) {
          dirRef.current = 1;
          return 0;
        }
        return next;
      });
    }, 30);
    return () => window.clearInterval(id);
  }, [playing]);

  const finishSession = async (finalHits: number) => {
    setPlaying(false);
    const safeHits = Math.max(0, Math.min(TOTAL_BEATS, finalHits));
    if (safeHits === 0) {
      setFeedback('Aucun sceau synchronisé — réessayez !');
      setLastResult({ hits: 0, chakra: 0, gold: 0 });
      return;
    }
    const res = await act({ type: 'rhythm-seals-claim', hits: safeHits });
    if (res) {
      const chakra = safeHits * 22;
      const gold = safeHits * 110;
      setLastResult({ hits: safeHits, chakra, gold });
      setFeedback(`Séquence terminée : ${safeHits}/${TOTAL_BEATS} sceaux parfaits !`);
      onSound('victory');
      if (res.message) notify(res.message);
    }
  };

  const startSession = () => {
    setPlaying(true);
    setBeat(0);
    setHits(0);
    setStreak(0);
    setCursor(10);
    dirRef.current = 1;
    tappedThisBeatRef.current = false;
    setTargetSeal(Math.floor(Math.random() * 4));
    setFeedback('Frappez le sceau lumineux quand le marqueur entre dans la zone dorée !');
    setLastResult(null);
    onSound('ui');
  };

  const handleTapSeal = (sealId: number) => {
    if (!playing || tappedThisBeatRef.current) return;
    tappedThisBeatRef.current = true;

    const inSweetSpot = cursor >= 36 && cursor <= 64;
    const isCorrectSeal = sealId === targetSeal;
    let nextHits = hits;

    if (isCorrectSeal && inSweetSpot) {
      nextHits = hits + 1;
      setHits(nextHits);
      setStreak((s) => s + 1);
      setFeedback(`Parfait ! ×${streak + 1}`);
      onSound('upgrade');
    } else if (isCorrectSeal) {
      setStreak(0);
      setFeedback('Bon sceau, hors rythme…');
      onSound('attack');
    } else {
      setStreak(0);
      setFeedback('Mauvais sceau !');
      onSound('ui');
    }

    const nextBeat = beat + 1;
    if (nextBeat >= TOTAL_BEATS) {
      void finishSession(nextHits);
      return;
    }
    setBeat(nextBeat);
    setTargetSeal(Math.floor(Math.random() * 4));
    tappedThisBeatRef.current = false;
  };

  return (
    <section className="rhythm-panel" aria-label="Mini-jeu des sceaux en rythme">
      <div className="panel-art-banner is-chakra">
        <img src={rhythmSealsBanner} alt="" className="panel-art-banner-img" loading="lazy" decoding="async" aria-hidden="true" />
        <div className="panel-art-banner-scrim" aria-hidden="true" />
        <div className="panel-art-banner-content">
          <div>
            <span className="eyebrow">
              <Music size={12} /> Entraînement Rythmé
            </span>
            <h2>Sceaux en Cadence</h2>
            <p className="panel-art-banner-sub">
              Touchez le sceau lumineux dans la zone dorée · jusqu’à +{TOTAL_BEATS * 22} chakra et +{TOTAL_BEATS * 110} ryō.
            </p>
          </div>
          {!playing ? (
            <Button size="sm" className="btn-luminous is-gold" disabled={busy} onClick={startSession}>
              <Play size={13} />
              {lastResult ? 'Rejouer' : 'Commencer'}
            </Button>
          ) : (
            <div className="rhythm-score-pill">
              <span>
                <Zap size={12} />
                {beat}/{TOTAL_BEATS}
              </span>
              <strong>
                <Sparkles size={12} />
                {hits} réussi{hits > 1 ? 's' : ''}
              </strong>
            </div>
          )}
        </div>
      </div>

      <div className="rhythm-track-wrap" aria-hidden="true">
        <div className="rhythm-zone" />
        <div className="rhythm-cursor" style={{ left: `${cursor}%` }} />
      </div>

      <div className="rhythm-seals-grid">
        {SEALS.map((s) => {
          const isTarget = playing && s.id === targetSeal;
          return (
            <button
              key={s.id}
              type="button"
              className={`rhythm-seal-btn tone-${s.tone} ${isTarget ? 'is-target' : ''}`}
              disabled={!playing}
              onClick={() => handleTapSeal(s.id)}
              aria-label={`Sceau ${s.label}${isTarget ? ' (cible)' : ''}`}
            >
              <span>{s.kanji}</span>
              <small>{s.label}</small>
            </button>
          );
        })}
      </div>

      <div className="rhythm-footer">
        <span>{feedback || 'Prêt pour une série de 8 sceaux.'}</span>
        {lastResult && lastResult.hits > 0 && (
          <strong>
            +{lastResult.chakra} chakra · +{lastResult.gold} ryō
          </strong>
        )}
      </div>
    </section>
  );
}
