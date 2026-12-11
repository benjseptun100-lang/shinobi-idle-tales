import { useEffect, useRef, useState } from 'react';
import { Flame, RotateCcw, Shield, Swords, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { duelTurn, isRivalGuardingTurn, isRivalStrongTurn, newDuel, RIVAL_STYLES, type DuelMove, type RivalStyle } from '@/lib/duel';
import { PixelShinobi } from './pixel-shinobi';
import forest from '@/assets/gba-forest.asset.json';
export function DojoDuel({ name, onSound }: { name: string; onSound: () => void }) {
  const [state, setState] = useState(newDuel);
  const [animating, setAnimating] = useState(false);
  const [wins, setWins] = useState(0);
  const animationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (animationTimer.current) clearTimeout(animationTimer.current); }, []);
  function move(action: DuelMove) {
    if (animating || state.result !== 'playing') return;
    onSound(); const next = duelTurn(state, action); if (next === state) return; if (next.result === 'won' && state.result !== 'won') setWins(value => value + 1); setState(next); setAnimating(true);
    if (animationTimer.current) clearTimeout(animationTimer.current);
    animationTimer.current = setTimeout(() => setAnimating(false), 420);
  }
  function chooseRival(style: RivalStyle) { if (state.turn === 1 && state.enemyHp === 100 && state.hp === 100) setState(newDuel(style)); }
  const strong = isRivalStrongTurn(state.turn, state.rivalStyle);
  const guarding = isRivalGuardingTurn(state.turn, state.rivalStyle);
  return <section className="dojo-duel" aria-label="Duel au tour par tour">
    <div className="duel-rival-select" aria-label="Choisir le profil du rival"><strong>Profil du rival</strong><div>{(Object.keys(RIVAL_STYLES) as RivalStyle[]).map(style => <Button key={style} size="sm" variant={state.rivalStyle === style ? 'default' : 'outline'} disabled={state.turn !== 1 || state.enemyHp !== 100 || state.hp !== 100} aria-pressed={state.rivalStyle === style} onClick={() => chooseRival(style)}>{RIVAL_STYLES[style].label}</Button>)}</div><small>{RIVAL_STYLES[state.rivalStyle].description}</small></div>
    <div className="duel-arena" data-effect={animating ? state.effect : ''}>
      <img src={forest.url} alt="Arène du dojo dans la forêt en pixel art" />
      <div className="duel-status rival-status"><strong>Rival {RIVAL_STYLES[state.rivalStyle].label} <span>N. 5</span></strong><progress value={state.enemyHp} max={100} aria-label="PV du rival" /><small>{state.enemyHp}/100 PV</small></div>
      <div className="duel-fighter rival-fighter"><PixelShinobi rival /></div>
      <div className="duel-fighter hero-fighter"><PixelShinobi back /></div>
      <div className="duel-status hero-status"><strong>{name}<span>N. 5</span></strong><progress value={state.hp} max={100} aria-label="PV du joueur" /><small>{state.hp}/100 PV · Chakra {state.energy}/5</small></div>
    </div>
    <div className="duel-console"><div className="duel-dialogue" aria-live="polite" aria-atomic="true"><small>TOUR {state.turn} · DOJO · SÉRIE {wins}</small><p>{state.log}</p>{state.result === 'playing' && <span>{strong ? '⚡ Frappe puissante annoncée : contre parfait disponible.' : guarding ? '🛡️ Le rival se met en garde : privilégiez le chakra.' : 'Le rival observe vos mouvements.'}</span>}{state.combo > 1 && <strong className="duel-combo">COMBO x{state.combo}</strong>}</div>
      {state.result === 'playing' ? <div className="duel-menu"><Button disabled={animating} onClick={() => move('attack')}><Swords />Taijutsu</Button><Button variant="secondary" disabled={animating} onClick={() => move('guard')}><Shield />Garde</Button><Button variant="outline" disabled={animating || state.energy < 2} onClick={() => move('chakra')}><Flame />Chakra · 2</Button>{strong && <Button variant="outline" disabled={animating || state.energy < 1} onClick={() => move('counter')}><Zap />Contre parfait · 1</Button>}</div> : <div className="duel-result-actions"><strong>{state.result === 'won' ? `Victoire · ${wins} ${wins > 1 ? 'duels' : 'duel'} remportés` : 'Duel terminé'}</strong><Button onClick={() => setState(newDuel(state.rivalStyle))}><RotateCcw />Nouveau duel</Button></div>}
    </div>
  </section>;
}
