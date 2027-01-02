import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Crosshair,
  Flame,
  Mountain,
  Play,
  RotateCcw,
  Sparkles,
  Swords,
  Users,
  Wind,
  Zap,
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import type { GamePanelProps } from './rpg-world';

const SEAL_SIGNS = [
  { label: 'Feu', kanji: '炎', tone: 'fire', Icon: Flame },
  { label: 'Vent', kanji: '風', tone: 'wind', Icon: Wind },
  { label: 'Foudre', kanji: '雷', tone: 'storm', Icon: Sparkles },
  { label: 'Terre', kanji: '岩', tone: 'earth', Icon: Mountain },
] as const;

const CLONE_SLOTS = [0, 1, 2, 3] as const;
const KUNAI_BEST_KEY = 'shinobi-kunai-reflex-best-v1';

export function ExtraMinigames({ state, act, busy, notify }: GamePanelProps) {
  // 1. Memory Seals state
  const [memory, setMemory] = useState<number[]>([]);
  const [phase, setPhase] = useState<'idle' | 'show' | 'play'>('idle');
  const [cursor, setCursor] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [tappedTile, setTappedTile] = useState<number | null>(null);
  const [round, setRound] = useState(1);
  const [memoryFeedback, setMemoryFeedback] = useState<{ text: string; kind: 'ok' | 'err' } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // 2. Shuriken Aim state
  const [aim, setAim] = useState(false);
  const [position, setPosition] = useState(0);
  const [hits, setHits] = useState(0);
  const [shots, setShots] = useState(0);
  const [result, setResult] = useState('');
  const [aimFlash, setAimFlash] = useState<'hit' | 'miss' | null>(null);
  const aimStart = useRef(0);

  // 3. Shadow Clone Spotter (Kage Bunshin)
  const [clonePhase, setClonePhase] = useState<'idle' | 'peek' | 'shuffle' | 'pick' | 'result'>('idle');
  const [cloneRound, setCloneRound] = useState(1);
  const [cloneHits, setCloneHits] = useState(0);
  const [realSlot, setRealSlot] = useState<number>(1);
  const [pickedSlot, setPickedSlot] = useState<number | null>(null);
  const [cloneMsg, setCloneMsg] = useState('Repérez le sceau doré parmi les clones.');
  const cloneTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // 4. Kunai Reflex Duel (Iaijutsu draw)
  const [reflexPhase, setReflexPhase] = useState<'idle' | 'wait' | 'go' | 'early' | 'done'>('idle');
  const [reflexMs, setReflexMs] = useState<number | null>(null);
  const [bestMs, setBestMs] = useState<number | null>(() => {
    try {
      const saved = Number(localStorage.getItem(KUNAI_BEST_KEY) ?? '0');
      return Number.isFinite(saved) && saved > 0 ? saved : null;
    } catch {
      return null;
    }
  });
  const reflexGoAt = useRef(0);
  const reflexTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout);
      cloneTimers.current.forEach(clearTimeout);
      if (reflexTimer.current) clearTimeout(reflexTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!aim) return;
    const timer = setInterval(
      () => setPosition((Math.floor((Date.now() - aimStart.current) / 30) * 2) % 101),
      30
    );
    return () => clearInterval(timer);
  }, [aim]);

  // --- Game 1: Memory Seals ---
  function flashMemoryFeedback(text: string, kind: 'ok' | 'err') {
    setMemoryFeedback({ text, kind });
    timers.current.push(setTimeout(() => setMemoryFeedback(null), 900));
  }

  function showSequence(sequence: number[]) {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setMemory(sequence);
    setPhase('show');
    setCursor(0);
    sequence.forEach((n, i) => {
      timers.current.push(setTimeout(() => setLit(n), i * 750 + 200));
      timers.current.push(setTimeout(() => setLit(null), i * 750 + 700));
    });
    timers.current.push(setTimeout(() => setPhase('play'), sequence.length * 750 + 200));
  }

  async function startMemory() {
    setMemoryFeedback(null);
    const response = await act({ type: 'memory-start' });
    const challenge = response?.runtime.memory;
    if (!challenge) return;
    setRound(challenge.round);
    showSequence(challenge.sequence);
  }

  async function tapSign(sign: number) {
    if (phase !== 'play' || busy) return;
    setTappedTile(sign);
    timers.current.push(setTimeout(() => setTappedTile(null), 240));
    const response = await act({ type: 'memory-tap', sign });
    if (!response) return;
    const challenge = response.runtime.memory;
    if (!challenge) {
      setPhase('idle');
      const won = response.message.includes('parfaite');
      flashMemoryFeedback(won ? 'SCEAU PARFAIT !' : 'SCEAU BRISÉ', won ? 'ok' : 'err');
      notify(response.message);
      return;
    }
    if (challenge.round !== round) {
      setRound(challenge.round);
      flashMemoryFeedback(`MANCHE ${challenge.round} !`, 'ok');
      showSequence(challenge.sequence);
    } else {
      setCursor(challenge.cursor);
    }
  }

  // --- Game 2: Shuriken Aim ---
  async function shoot() {
    const response = await act({ type: aim ? 'aim-shot' : 'aim-start' });
    if (!response) return;
    const challenge = response.runtime.aim;
    if (!aim && challenge) {
      aimStart.current = Date.now() - (response.serverNow - challenge.startedAt);
      setHits(0);
      setShots(0);
      setResult('');
      setPosition(0);
      setAimFlash(null);
    }
    if (aim) {
      const hit = response.message.includes('mille') || (challenge ? challenge.hits > hits : false);
      setAimFlash(hit ? 'hit' : 'miss');
      setTimeout(() => setAimFlash(null), 380);
    }
    if (challenge) {
      setHits(challenge.hits);
      setShots(challenge.shots);
    } else {
      setShots(5);
      notify(response.message);
    }
    setAim(Boolean(challenge));
    setResult(response.message);
  }

  // --- Game 3: Shadow Clone Spotter ---
  function startCloneRound(roundNum: number, currentHits: number) {
    cloneTimers.current.forEach(clearTimeout);
    cloneTimers.current = [];
    const target = Math.floor(Math.random() * 4);
    setCloneRound(roundNum);
    setCloneHits(currentHits);
    setRealSlot(target);
    setPickedSlot(null);
    setClonePhase('peek');
    setCloneMsg('Mémorisez le vrai shinobi !');

    cloneTimers.current.push(
      setTimeout(() => {
        setClonePhase('shuffle');
        setCloneMsg('Les clones permutent…');
      }, 950)
    );
    cloneTimers.current.push(
      setTimeout(() => {
        setClonePhase('pick');
        setCloneMsg('Où se cache l’original ?');
      }, 2150)
    );
  }

  function startCloneGame() {
    if (clonePhase !== 'idle' && clonePhase !== 'result') return;
    startCloneRound(1, 0);
  }

  async function pickClone(slot: number) {
    if (clonePhase !== 'pick' || busy) return;
    setPickedSlot(slot);
    setClonePhase('result');
    const correct = slot === realSlot;
    const nextHits = cloneHits + (correct ? 1 : 0);
    setCloneHits(nextHits);
    setCloneMsg(correct ? 'Touché ! Vrai shinobi démasqué.' : 'Fumée ! C’était un clone.');

    if (cloneRound >= 3) {
      if (nextHits > 0) {
        const res = await act({ type: 'shadow-clone-claim', streak: Math.min(3, nextHits) as 1 | 2 | 3 });
        if (res?.message) notify(res.message);
      } else {
        notify('Aucun clone démasqué. Réessayez !');
      }
      cloneTimers.current.push(setTimeout(() => setClonePhase('idle'), 1100));
    } else {
      cloneTimers.current.push(
        setTimeout(() => {
          startCloneRound(cloneRound + 1, nextHits);
        }, 900)
      );
    }
  }

  // --- Game 4: Kunai Reflex Duel ---
  function startReflex() {
    if (reflexTimer.current) clearTimeout(reflexTimer.current);
    setReflexMs(null);
    setReflexPhase('wait');
    const delay = 1200 + Math.floor(Math.random() * 1900);
    reflexTimer.current = setTimeout(() => {
      reflexGoAt.current = performance.now();
      setReflexPhase('go');
    }, delay);
  }

  async function strikeReflex() {
    if (reflexPhase === 'idle' || reflexPhase === 'early' || reflexPhase === 'done') {
      startReflex();
      return;
    }
    if (reflexPhase === 'wait') {
      if (reflexTimer.current) clearTimeout(reflexTimer.current);
      setReflexPhase('early');
      return;
    }
    if (reflexPhase === 'go') {
      const ms = Math.max(60, Math.min(2000, Math.round(performance.now() - reflexGoAt.current)));
      setReflexMs(ms);
      setReflexPhase('done');
      if (bestMs === null || ms < bestMs) {
        setBestMs(ms);
        try {
          localStorage.setItem(KUNAI_BEST_KEY, String(ms));
        } catch {
          // Optional
        }
      }
      const res = await act({ type: 'kunai-reflex-claim', ms });
      if (res?.message) notify(res.message);
    }
  }

  return (
    <>
      {/* 1. Memory Seals */}
      <article className={`minigame-card mg-memory ${memoryFeedback ? `is-${memoryFeedback.kind}` : ''}`}>
        <div className="mg-card-head">
          <span className="mg-icon-badge is-gold"><Sparkles size={18} /></span>
          <div>
            <span className="eyebrow">Mémoire des signes</span>
            <h2>Les sceaux de chakra</h2>
          </div>
        </div>
        <div className="game-score">
          <span>Manche {round}/3</span>
          <strong>
            {memoryFeedback
              ? memoryFeedback.text
              : phase === 'show'
                ? 'Observation'
                : phase === 'play'
                  ? `${cursor}/${memory.length} signes`
                  : 'Prêt'}
          </strong>
        </div>
        <div className="memory-board">
          {SEAL_SIGNS.map(({ label, kanji, tone, Icon }, i) => (
            <Button
              key={label}
              variant="secondary"
              className={`memory-tile tone-${tone} ${tappedTile === i ? 'is-tapped' : ''}`}
              data-lit={lit === i}
              disabled={phase !== 'play' || busy}
              aria-label={`Signe ${label}`}
              onClick={() => void tapSign(i)}
            >
              <em className="seal-tile-kanji" aria-hidden="true">{kanji}</em>
              <Icon size={16} />
            </Button>
          ))}
        </div>
        <Button onClick={() => void startMemory()} disabled={phase !== 'idle' || busy} className="w-full">
          <Play size={14} />
          {phase === 'idle' ? 'Commencer' : phase === 'show' ? 'Mémorisation…' : 'Reproduire le sceau'}
        </Button>
        <small>3 manches · 120 ryō · 60 XP</small>
      </article>

      {/* 2. Shuriken Aim */}
      <article className={`minigame-card mg-aim ${aimFlash ? `is-${aimFlash}` : ''}`}>
        <div className="mg-card-head">
          <span className="mg-icon-badge is-crimson"><Crosshair size={18} /></span>
          <div>
            <span className="eyebrow">Précision du ninja</span>
            <h2>Lancer de shuriken</h2>
          </div>
        </div>
        <div className="game-score">
          <span>{shots}/5 lancers</span>
          <strong>{hits} touche{hits > 1 ? 's' : ''}</strong>
        </div>
        <div className="aim-board">
          <div className="aim-zone" />
          <div className={`aim-marker ${aim ? 'is-spinning' : ''}`} style={{ left: `${position}%` }}>
            <Crosshair size={22} />
          </div>
          <span className={aimFlash === 'hit' ? 'is-pop' : ''}>◎</span>
          {aimFlash === 'hit' && <i className="aim-spark-burst" aria-hidden="true" />}
        </div>
        <div className="aim-pips" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((idx) => (
            <i key={idx} className={idx < shots ? (idx < hits ? 'is-hit' : 'is-spent') : ''} />
          ))}
        </div>
        <p className="aim-result" role="status">{result || 'Cible en mouvement'}</p>
        <Button className="w-full" disabled={busy} onClick={() => void shoot()}>
          {aim ? <Crosshair size={14} /> : <RotateCcw size={14} />}
          {aim ? 'Lancer' : 'Commencer'}
        </Button>
        <small>3 touches minimum · 100 ryō · 50 XP</small>
      </article>

      {/* 3. Shadow Clone Spotter (NEW) */}
      <article className={`minigame-card mg-clones phase-${clonePhase}`}>
        <div className="mg-card-head">
          <span className="mg-icon-badge is-azure"><Users size={18} /></span>
          <div>
            <span className="eyebrow">Illusion Kage Bunshin</span>
            <h2>Clones d’Ombre</h2>
          </div>
        </div>
        <div className="game-score">
          <span>Manche {cloneRound}/3</span>
          <strong>{cloneHits} démasqué{cloneHits > 1 ? 's' : ''}</strong>
        </div>
        <div className="clone-stage" aria-label="Plateau des clones d’ombre">
          {CLONE_SLOTS.map((slot) => {
            const isReal = slot === realSlot;
            const showGold =
              (clonePhase === 'peek' && isReal) ||
              (clonePhase === 'result' && isReal);
            const showSmoke = clonePhase === 'result' && pickedSlot === slot && !isReal;
            return (
              <button
                key={slot}
                type="button"
                className={`clone-tile ${showGold ? 'is-real' : ''} ${showSmoke ? 'is-poof' : ''} ${clonePhase === 'shuffle' ? `is-shuffle-${slot}` : ''}`}
                disabled={clonePhase !== 'pick' || busy}
                onClick={() => void pickClone(slot)}
                aria-label={`Clone ${slot + 1}`}
              >
                <span className="clone-kanji" aria-hidden="true">
                  {showGold ? '真' : showSmoke ? '煙' : '影'}
                </span>
                <small>{showGold ? 'Original' : showSmoke ? 'Poof !' : `#${slot + 1}`}</small>
              </button>
            );
          })}
        </div>
        <p className="aim-result" role="status">{cloneMsg}</p>
        <Button
          className="w-full"
          variant={clonePhase === 'pick' ? 'secondary' : 'default'}
          disabled={busy || clonePhase === 'peek' || clonePhase === 'shuffle'}
          onClick={startCloneGame}
        >
          <Sparkles size={14} />
          {clonePhase === 'idle' || clonePhase === 'result' ? 'Lancer l’illusion' : 'En cours…'}
        </Button>
        <small>Jusqu’à 195 ryō · 105 XP</small>
      </article>

      {/* 4. Kunai Reflex Duel (NEW) */}
      <article className={`minigame-card mg-reflex phase-${reflexPhase}`}>
        <div className="mg-card-head">
          <span className="mg-icon-badge is-jade"><Zap size={18} /></span>
          <div>
            <span className="eyebrow">Duel éclair Iaijutsu</span>
            <h2>Réflexe du Kunai</h2>
          </div>
        </div>
        <div className="game-score">
          <span>Record {bestMs ? `${bestMs} ms` : '—'}</span>
          <strong>{reflexMs ? `${reflexMs} ms` : reflexPhase === 'go' ? 'FRAPPE !' : reflexPhase === 'wait' ? 'Silence…' : 'Prêt'}</strong>
        </div>
        <button
          type="button"
          className={`reflex-pad phase-${reflexPhase}`}
          onClick={() => void strikeReflex()}
          disabled={busy}
          aria-label="Zone de réflexe du kunai"
        >
          <span className="reflex-ring" aria-hidden="true" />
          <em className="reflex-kanji" aria-hidden="true">
            {reflexPhase === 'go' ? '斬' : reflexPhase === 'wait' ? '静' : reflexPhase === 'early' ? '早' : reflexPhase === 'done' ? '勝' : '忍'}
          </em>
          <strong>
            {reflexPhase === 'go'
              ? 'FRAPPEZ MAINTENANT !'
              : reflexPhase === 'wait'
                ? 'Attendez l’éclair écarlate…'
                : reflexPhase === 'early'
                  ? 'Trop tôt ! Touchez pour rejouer'
                  : reflexPhase === 'done'
                    ? `${reflexMs} ms · Touchez pour rejouer`
                    : 'Touchez pour commencer'}
          </strong>
          {reflexPhase === 'done' && <i className="reflex-slash-fx" aria-hidden="true" />}
        </button>
        <Button className="w-full" variant={reflexPhase === 'go' ? 'default' : 'outline'} disabled={busy} onClick={() => void strikeReflex()}>
          <Swords size={14} />
          {reflexPhase === 'go' ? 'FRAPPER !' : reflexPhase === 'wait' ? 'En attente…' : 'Nouveau duel éclair'}
        </Button>
        <small>Bonus vitesse ≤ 280 ms · jusqu’à 170 ryō · 85 XP</small>
      </article>

      <div className="minigame-record">
        <Check />
        <strong>{state.rpg.gamesWon}</strong>
        victoires aux mini-jeux
      </div>
    </>
  );
}
