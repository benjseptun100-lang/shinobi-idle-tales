import { useState } from 'react';
import { Flame, RotateCcw, Shield, Swords } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { duelTurn, newDuel, type DuelMove } from '@/lib/duel';
import { PixelShinobi } from './pixel-shinobi';
import forest from '@/assets/gba-forest.asset.json';
export function DojoDuel({ name, onSound }: { name: string; onSound: () => void }) {
  const [state, setState] = useState(newDuel);
  const [animating, setAnimating] = useState(false);
  function move(action: DuelMove) {
    if (animating || state.result !== 'playing') return;
    onSound(); setState(s => duelTurn(s, action)); setAnimating(true);
    setTimeout(() => setAnimating(false), 420);
  }
  return <section className="dojo-duel" aria-label="Duel au tour par tour">
    <div className="duel-arena" data-effect={animating ? state.effect : ''}>
      <img src={forest.url} alt="Arène du dojo dans la forêt en pixel art" />
      <div className="duel-status rival-status"><strong>Rival du dojo <span>N. 5</span></strong><progress value={state.enemyHp} max={100} aria-label="PV du rival" /><small>{state.enemyHp}/100 PV</small></div>
      <div className="duel-fighter rival-fighter"><PixelShinobi rival /></div>
      <div className="duel-fighter hero-fighter"><PixelShinobi back /></div>
      <div className="duel-status hero-status"><strong>{name}<span>N. 5</span></strong><progress value={state.hp} max={100} aria-label="PV du joueur" /><small>{state.hp}/100 PV · Chakra {state.energy}/5</small></div>
    </div>
    <div className="duel-console"><div className="duel-dialogue" aria-live="polite"><small>TOUR {state.turn} · DOJO</small><p>{state.log}</p>{state.result === 'playing' && <span>{state.turn % 3 === 0 ? 'Le rival prépare une frappe puissante.' : 'Le rival observe votre garde.'}</span>}</div>
      {state.result === 'playing' ? <div className="duel-menu"><Button disabled={animating} onClick={() => move('attack')}><Swords />Taijutsu</Button><Button variant="secondary" disabled={animating} onClick={() => move('guard')}><Shield />Garde</Button><Button variant="outline" disabled={animating || state.energy < 2} onClick={() => move('chakra')}><Flame />Chakra · 2</Button></div> : <Button onClick={() => setState(newDuel())}><RotateCcw />Nouveau duel</Button>}
    </div>
  </section>;
}