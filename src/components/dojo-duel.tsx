import { useEffect, useRef, useState } from 'react';
import { Flame, Hammer, RotateCcw, Shield, Sparkles, Swords, Zap } from 'lucide-react';
import dojoDuelBannerAsset from "@/src/assets/images/dojo_duel_banner_1798921829706.jpg.asset.json";
const dojoDuelBanner = dojoDuelBannerAsset.url;
import { Button } from '@/src/components/ui/button';
import { duelTurn, isRivalGuardingTurn, isRivalStrongTurn, newDuel, RIVAL_STYLES, type DuelMove, type RivalStyle } from '@/src/lib/duel';
import type { SoundKind } from '@/src/lib/game-sound';
import { UltimateCutIn } from './combat-effects';
import { PixelShinobi } from './pixel-shinobi';
import forest from '@/src/assets/forest-battle-refined.png';

const BEST_STREAK_KEY = 'shinobi-dojo-best-streak-v1';

export function DojoDuel({ name, onSound }: { name: string; onSound: (kind: SoundKind) => void }) {
  const [state, setState] = useState(newDuel);
  const [animating, setAnimating] = useState(false);
  const [wins, setWins] = useState(0);
  const [comboPop, setComboPop] = useState<{ id: number; text: string } | null>(null);
  const [cutIn, setCutIn] = useState<{ id: number; technique: string; kanji: string } | null>(null);
  const [bestStreak, setBestStreak] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(BEST_STREAK_KEY) ?? '0');
      return Number.isFinite(saved) && saved > 0 ? Math.floor(saved) : 0;
    } catch {
      return 0;
    }
  });
  const animationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (animationTimer.current) clearTimeout(animationTimer.current); }, []);

  function move(action: DuelMove) {
    if (animating || state.result !== 'playing') return;
    const next = duelTurn(state, action);
    if (next === state) return;

    if (action === 'chakra' || action === 'counter' || next.combo >= 3) {
      setCutIn({
        id: Date.now(),
        technique: action === 'counter' ? 'CONTRE ÉCLAIR' : action === 'chakra' ? 'ONDE DE CHAKRA' : `COMBO ×${next.combo}`,
        kanji: action === 'counter' ? '反' : action === 'chakra' ? '波' : '連',
      });
      window.setTimeout(() => setCutIn(null), 680);
    }

    if (next.combo > 1) {
      setComboPop({ id: Date.now(), text: `COMBO ×${next.combo}` });
      window.setTimeout(() => setComboPop(null), 700);
    }

    if (next.result === 'won') {
      onSound('victory');
      setWins(value => {
        const updated = value + 1;
        setBestStreak(prev => {
          if (updated > prev) {
            try { localStorage.setItem(BEST_STREAK_KEY, String(updated)); } catch { /* Optional */ }
            return updated;
          }
          return prev;
        });
        return updated;
      });
    } else if (next.result === 'lost') {
      onSound('hurt');
      setWins(0);
    } else if (action === 'chakra' || action === 'break') {
      onSound('skill');
    } else if (action === 'focus') {
      onSound('upgrade');
    } else if (action === 'counter') {
      onSound('ultimate');
    } else {
      onSound('attack');
    }
    setState(next);
    setAnimating(true);
    if (animationTimer.current) clearTimeout(animationTimer.current);
    animationTimer.current = setTimeout(() => setAnimating(false), 420);
  }

  function chooseRival(style: RivalStyle) {
    if (state.turn === 1 && state.enemyHp === 100 && state.hp === 100) {
      onSound('ui');
      setState(newDuel(style));
    }
  }

  const strong = !state.rivalStunned && isRivalStrongTurn(state.turn, state.rivalStyle);
  const guarding = !state.rivalStunned && isRivalGuardingTurn(state.turn, state.rivalStyle);

  return (
    <section className="dojo-duel is-luminous" aria-label="Duel au tour par tour">
      <div className="panel-art-banner is-gold">
        <img src={dojoDuelBanner} alt="Cour du dojo" loading="eager" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">Dojo · Tour {state.turn}</span>
          <strong>Duel Tactique</strong>
        </div>
        <div className="banner-timer-corner">
          <span>Série {wins}{bestStreak > 0 ? ` · Rec. ${bestStreak}` : ''}</span>
        </div>
      </div>

      <div className="duel-rival-select" aria-label="Choisir le profil du rival">
        <strong>Profil rival</strong>
        <div>
          {(Object.keys(RIVAL_STYLES) as RivalStyle[]).map(style => (
            <Button
              key={style}
              size="sm"
              variant={state.rivalStyle === style ? 'default' : 'outline'}
              disabled={state.turn !== 1 || state.enemyHp !== 100 || state.hp !== 100}
              aria-pressed={state.rivalStyle === style}
              onClick={() => chooseRival(style)}
            >
              {RIVAL_STYLES[style].label}
            </Button>
          ))}
        </div>
        <small>{RIVAL_STYLES[state.rivalStyle].description}</small>
      </div>

      <div className={`duel-arena ${animating ? 'is-clash-flash' : ''}`} data-effect={animating ? state.effect : ''}>
        <img src={forest} alt="Arène du dojo dans la forêt en pixel art" />
        {cutIn && (
          <UltimateCutIn
            key={`dojo-cutin-${cutIn.id}`}
            name={name}
            technique={cutIn.technique}
            kanji={cutIn.kanji}
            variant="ultimate"
          />
        )}
        {comboPop && (
          <span key={comboPop.id} className="duel-combo-burst">
            {comboPop.text}
          </span>
        )}
        <div className="duel-status rival-status">
          <strong>
            Rival {RIVAL_STYLES[state.rivalStyle].label} <span>N. 5</span>
          </strong>
          <progress value={state.enemyHp} max={100} aria-label="PV du rival" />
          <small>{state.enemyHp}/100 PV</small>
          {state.rivalStunned && <em className="duel-tag stunned">ÉTOURDI</em>}
          {!state.rivalStunned && strong && <em className="duel-tag strong">FRAPPE FORTE</em>}
          {!state.rivalStunned && guarding && <em className="duel-tag guard">GARDE ACTIVE</em>}
        </div>
        <div className="duel-fighter rival-fighter"><PixelShinobi rival /></div>
        <div className="duel-fighter hero-fighter"><PixelShinobi back /></div>
        <div className="duel-status hero-status">
          <strong>{name}<span>N. 5</span></strong>
          <progress value={state.hp} max={100} aria-label="PV du joueur" />
          <small>{state.hp}/100 PV · Chakra {state.energy}/5</small>
          {state.focused && <em className="duel-tag focused">CONCENTRÉ ×1,4</em>}
        </div>
      </div>

      <div className="duel-console">
        <div className="duel-dialogue" aria-live="polite" aria-atomic="true">
          <small>
            TOUR {state.turn} · SÉRIE {wins}{bestStreak > 0 ? ` · RECORD ${bestStreak}` : ''}
          </small>
          <p>{state.log}</p>
          {state.result === 'playing' && (
            <span>
              {state.rivalStunned
                ? 'Rival étourdi : frappez fort ou concentrez-vous.'
                : strong
                  ? 'Frappe forte annoncée : contre parfait prêt.'
                  : guarding
                    ? 'Garde active : Brise-garde ou Chakra recommandé.'
                    : 'Le rival observe vos mouvements.'}
            </span>
          )}
          {state.combo > 1 && <strong className="duel-combo">COMBO ×{state.combo}</strong>}
        </div>

        {state.result === 'playing' ? (
          <div className="duel-menu">
            <Button disabled={animating} onClick={() => move('attack')}>
              <Swords />Taijutsu
            </Button>
            <Button variant="secondary" disabled={animating} onClick={() => move('guard')}>
              <Shield />Garde
            </Button>
            <Button variant="secondary" disabled={animating} onClick={() => move('focus')}>
              <Sparkles />Concentration
            </Button>
            <Button variant="outline" disabled={animating || state.energy < 1} onClick={() => move('break')}>
              <Hammer />Brise-garde · 1
            </Button>
            <Button
              className={state.energy >= 2 ? 'btn-luminous is-crimson' : ''}
              variant="outline"
              disabled={animating || state.energy < 2}
              onClick={() => move('chakra')}
            >
              <Flame />Chakra · 2
            </Button>
            {strong && (
              <Button
                className={state.energy >= 1 ? 'btn-luminous is-gold' : ''}
                variant="outline"
                disabled={animating || state.energy < 1}
                onClick={() => move('counter')}
              >
                <Zap />Contre · 1
              </Button>
            )}
          </div>
        ) : (
          <div className="duel-result-actions">
            <strong>
              {state.result === 'won'
                ? `Victoire · Série ${wins}${bestStreak > 0 ? ` (record ${bestStreak})` : ''}`
                : 'Duel terminé · série réinitialisée'}
            </strong>
            <Button className="btn-luminous is-gold" onClick={() => { onSound('ui'); setState(newDuel(state.rivalStyle)); }}>
              <RotateCcw />Nouveau duel
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
