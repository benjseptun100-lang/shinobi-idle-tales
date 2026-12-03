export type DuelMove = 'attack' | 'guard' | 'chakra';
export type DuelState = { hp: number; enemyHp: number; energy: number; turn: number; log: string; result: 'playing' | 'won' | 'lost'; effect: DuelMove | null };
export const newDuel = (): DuelState => ({ hp: 100, enemyHp: 100, energy: 3, turn: 1, log: 'Un rival du dojo vous défie !', result: 'playing', effect: null });
export function duelTurn(state: DuelState, move: DuelMove): DuelState {
  if (state.result !== 'playing' || (move === 'chakra' && state.energy < 2)) return state;
  const enemyHp = Math.max(0, state.enemyHp - (move === 'chakra' ? 32 : move === 'attack' ? 18 : 0));
  const strong = state.turn % 3 === 0;
  const damage = move === 'guard' ? 4 : strong ? 24 : 14;
  const hp = enemyHp === 0 ? state.hp : Math.max(0, state.hp - damage);
  const result = enemyHp === 0 ? 'won' : hp === 0 ? 'lost' : 'playing';
  return { hp, enemyHp, energy: Math.min(5, state.energy + (move === 'guard' ? 2 : move === 'chakra' ? -2 : 1)), turn: state.turn + 1, result, effect: move,
    log: result === 'won' ? 'Victoire ! Le rival s’incline.' : result === 'lost' ? 'Votre shinobi est épuisé…' : `${move === 'guard' ? 'Garde ! Le chakra se régénère.' : move === 'chakra' ? 'Orbe de chakra ! −32 PV.' : 'Taijutsu ! −18 PV.'} Le rival ${strong ? 'frappe fort' : 'riposte'} : −${damage} PV.` };
}