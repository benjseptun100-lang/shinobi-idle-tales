import { useEffect, useRef, useState } from "react";
import { Check, Crosshair, Flame, Play, RotateCcw, Sparkles, Target, Wind } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GamePanelProps } from "./rpg-world";
const signs = [Flame, Wind, Sparkles, Target];
export function ExtraMinigames({ state, act, busy, notify }: GamePanelProps) {
  const [memory, setMemory] = useState<number[]>([]);
  const [phase, setPhase] = useState<"idle" | "show" | "play">("idle");
  const [cursor, setCursor] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [round, setRound] = useState(1);
  const [memoryMessage, setMemoryMessage] = useState("Prêt");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [aim, setAim] = useState(false);
  const [position, setPosition] = useState(0);
  const [hits, setHits] = useState(0);
  const [shots, setShots] = useState(0);
  const [result, setResult] = useState("");
  const aimStart = useRef(0);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (!aim) return;
    const timer = setInterval(
      () => setPosition((Math.floor((Date.now() - aimStart.current) / 30) * 2) % 101),
      30,
    );
    return () => clearInterval(timer);
  }, [aim]);
  function showSequence(sequence: number[]) {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setMemory(sequence);
    setPhase("show");
    setCursor(0);
    sequence.forEach((n, i) => {
      timers.current.push(
        setTimeout(
          () => {
            setLit(n);
            setMemoryMessage(`Signe ${i + 1} sur ${sequence.length} · symbole ${n + 1}`);
          },
          i * 750 + 200,
        ),
      );
      timers.current.push(setTimeout(() => setLit(null), i * 750 + 700));
    });
    timers.current.push(
      setTimeout(
        () => {
          setPhase("play");
          setMemoryMessage("À vous de reproduire la séquence.");
        },
        sequence.length * 750 + 200,
      ),
    );
  }
  async function startMemory() {
    const response = await act({ type: "memory-start" });
    const challenge = response?.runtime.memory;
    if (!response) {
      notify("Le défi de mémoire n’a pas pu démarrer. Réessayez.");
      return;
    }
    if (!challenge) {
      setMemoryMessage(response.message || "Le défi de mémoire est indisponible.");
      notify(response.message || "Le défi de mémoire est indisponible.");
      return;
    }
    setRound(challenge.round);
    showSequence(challenge.sequence);
  }
  async function tapSign(sign: number) {
    if (phase !== "play" || busy) return;
    const response = await act({ type: "memory-tap", sign });
    if (!response) {
      const message = "Le signe n’a pas été confirmé. Réessayez.";
      setMemoryMessage(message);
      notify(message);
      return;
    }
    const challenge = response.runtime.memory;
    if (!challenge) {
      setPhase("idle");
      setLit(null);
      setMemoryMessage(response.message || "Défi terminé.");
      notify(response.message || "Défi terminé.");
      return;
    }
    if (challenge.round !== round) {
      setRound(challenge.round);
      showSequence(challenge.sequence);
    } else {
      setCursor(challenge.cursor);
      setMemoryMessage(`Signe ${challenge.cursor} sur ${memory.length} reproduits.`);
    }
  }
  async function shoot() {
    const response = await act({ type: aim ? "aim-shot" : "aim-start" });
    if (!response) {
      const message = "Le lancer n’a pas été confirmé. Réessayez.";
      setResult(message);
      notify(message);
      return;
    }
    const challenge = response.runtime.aim;
    if (!aim && challenge) {
      aimStart.current = Date.now() - (response.serverNow - challenge.startedAt);
      setHits(0);
      setShots(0);
      setResult("");
      setPosition(0);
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
  return (
    <>
      <article className="minigame-card">
        <Sparkles />
        <span className="eyebrow">Mémoire des signes</span>
        <h2>Les sceaux de chakra</h2>
        <div className="game-score">
          <span>Manche {round}/3</span>
          <strong aria-live="polite" aria-atomic="true">
            {memoryMessage}
          </strong>
        </div>
        <div className="memory-board">
          {signs.map((Icon, i) => (
            <Button
              key={i}
              variant="secondary"
              className="memory-tile"
              data-lit={lit === i}
              disabled={phase !== "play" || busy}
              aria-label={`Signe ${i + 1}`}
              onClick={() => void tapSign(i)}
            >
              <Icon />
            </Button>
          ))}
        </div>
        <Button onClick={() => void startMemory()} disabled={phase !== "idle" || busy}>
          <Play />
          {phase === "idle"
            ? "Commencer"
            : phase === "show"
              ? "Mémorisation…"
              : "Reproduire le sceau"}
        </Button>
        <small>3 manches · 120 ryō · 60 XP</small>
      </article>
      <article className="minigame-card">
        <Crosshair />
        <span className="eyebrow">Précision du ninja</span>
        <h2>Lancer de shuriken</h2>
        <div className="game-score" aria-live="polite" aria-atomic="true">
          <span>{shots}/5 lancers</span>
          <strong>{hits} touches</strong>
        </div>
        <div className="aim-board">
          <div className="aim-zone" />
          <div className="aim-marker" style={{ left: `${position}%` }}>
            <Crosshair />
          </div>
          <span>◎</span>
        </div>
        <p className="aim-result" role="status">
          {result || "Cible en mouvement"}
        </p>
        <Button className="w-full" disabled={busy} onClick={() => void shoot()}>
          {aim ? <Crosshair /> : <RotateCcw />}
          {aim ? "Lancer" : "Commencer"}
        </Button>
        <small>3 touches minimum · 100 ryō · 50 XP</small>
      </article>
      <div className="minigame-record">
        <Check />
        <strong>{state.rpg.gamesWon}</strong>victoires aux mini-jeux
      </div>
    </>
  );
}
