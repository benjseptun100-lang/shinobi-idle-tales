export type DuelMove = 'attack' | 'guard' | 'chakra' | 'counter' | 'break' | 'focus';
export type RivalStyle = 'assault' | 'guardian' | 'tactician';
export const RIVAL_STYLES: Record<RivalStyle, { label: string; description: string }> = {
 assault: { label: 'Assaut', description: 'Pression rapide · frappe puissante un tour sur deux.' },
 guardian: { label: 'Gardien', description: 'Défense renforcée · bloque certains coups et frappe moins souvent fort.' },
 tactician: { label: 'Tacticien', description: 'Rythme équilibré · alternance de garde et de frappes puissantes.' },
};
export type DuelState = {
 hp: number;
 enemyHp: number;
 energy: number;
 turn: number;
 log: string;
 result: 'playing' | 'won' | 'lost';
 effect: DuelMove | null;
 combo: number;
 rivalGuarding: boolean;
 rivalStyle: RivalStyle;
 focused: boolean;
 rivalStunned: boolean;
};
export const newDuel = (rivalStyle: RivalStyle = 'tactician'): DuelState => ({
 hp: 100,
 enemyHp: 100,
 energy: 3,
 turn: 1,
 log: `Un rival ${RIVAL_STYLES[rivalStyle].label.toLowerCase()} vous défie !`,
 result: 'playing',
 effect: null,
 combo: 0,
 rivalGuarding: false,
 rivalStyle,
 focused: false,
 rivalStunned: false,
});
export function isRivalStrongTurn(turn: number, style: RivalStyle): boolean {
 if (style === 'assault') return turn % 2 === 0;
 if (style === 'guardian') return turn % 4 === 0;
 return turn % 3 === 0;
}
export function isRivalGuardingTurn(turn: number, style: RivalStyle): boolean {
 if (style === 'assault') return false;
 if (style === 'guardian') return turn % 3 === 2;
 return turn % 4 === 2;
}
export function duelTurn(state: DuelState, move: DuelMove): DuelState {
 if (state.result !== 'playing') return state;
 const strong = !state.rivalStunned && isRivalStrongTurn(state.turn, state.rivalStyle);
 const rivalGuarding = !state.rivalStunned && isRivalGuardingTurn(state.turn, state.rivalStyle);
 if (move === 'chakra' && state.energy < 2) return state;
 if (move === 'break' && state.energy < 1) return state;
 if (move === 'counter' && (!strong || state.energy < 1)) return state;

 const focusMult = state.focused ? 1.4 : 1;
 const isOffensive = move === 'attack' || move === 'chakra' || move === 'counter' || move === 'break';
 const combo = move === 'attack' ? Math.min(3, state.combo + 1) : 0;

 let rawDamage = 0;
 if (move === 'counter') rawDamage = 28;
 else if (move === 'chakra') rawDamage = 32;
 else if (move === 'attack') rawDamage = 18 + Math.max(0, combo - 1) * 4;
 else if (move === 'break') rawDamage = rivalGuarding ? 26 : 10;

 const boostedDamage = Math.round(rawDamage * focusMult);
 const enemyDamage =
  rivalGuarding && move !== 'chakra' && move !== 'counter' && move !== 'break'
   ? Math.floor(boostedDamage / 2)
   : boostedDamage;
 const enemyHp = Math.max(0, state.enemyHp - enemyDamage);

 const stunsRival = move === 'break' && rivalGuarding;
 let rivalDamage = 0;
 if (enemyHp > 0 && move !== 'counter' && !stunsRival && !state.rivalStunned) {
  const baseRival = strong ? 24 : 14;
  rivalDamage = move === 'guard' ? 4 : move === 'focus' ? Math.round(baseRival * 0.75) : baseRival;
 }

 const heal = move === 'focus' ? 15 : 0;
 const hp = Math.max(0, Math.min(100, state.hp + heal - rivalDamage));
 const result = enemyHp === 0 ? 'won' : hp === 0 ? 'lost' : 'playing';

 const energyDelta =
  move === 'guard' || move === 'focus' ? 2
   : move === 'chakra' ? -2
   : move === 'counter' || move === 'break' ? -1
   : 1;
 const energy = Math.max(0, Math.min(5, state.energy + energyDelta));
 const focused = move === 'focus' ? true : isOffensive ? false : state.focused;

 const focusNote = state.focused && isOffensive ? ' (Concentration ×1,4 !)' : '';
 let actionLog = '';
 if (move === 'counter') actionLog = `Contre parfait ! Vous déjouez la frappe puissante : −${enemyDamage} PV${focusNote}.`;
 else if (move === 'guard') actionLog = 'Garde ! Le chakra se régénère.';
 else if (move === 'focus') actionLog = 'Concentration ! +15 PV, +2 chakra et prochaine attaque renforcée ×1,4.';
 else if (move === 'chakra') actionLog = `Orbe de chakra ! −${enemyDamage} PV${focusNote}.`;
 else if (move === 'break') {
  actionLog = stunsRival
   ? `Brise-garde ! Posture adverse pulvérisée et étourdie : −${enemyDamage} PV${focusNote}.`
   : `Brise-garde sans cible défensive : −${enemyDamage} PV${focusNote}.`;
 } else {
  actionLog = `Taijutsu ! −${enemyDamage} PV${combo > 1 ? ` · combo x${combo}` : ''}${focusNote}.`;
 }

 const guardNote =
  rivalGuarding && move !== 'chakra' && move !== 'counter' && move !== 'break'
   ? ' Le rival bloque une partie de l’impact.'
   : '';
 const rivalNote =
  stunsRival
   ? ' Le rival est étourdi !'
   : state.rivalStunned
    ? ' Le rival se remet de son étourdissement.'
    : move === 'counter'
     ? ''
     : ` Le rival ${strong ? 'frappe fort' : 'riposte'} : −${rivalDamage} PV.`;

 return {
  hp,
  enemyHp,
  energy,
  turn: state.turn + 1,
  result,
  effect: move,
  combo,
  rivalGuarding,
  rivalStyle: state.rivalStyle,
  focused,
  rivalStunned: stunsRival,
  log:
   result === 'won'
    ? 'Victoire ! Le rival s’incline.'
    : result === 'lost'
     ? 'Votre shinobi est épuisé…'
     : `${actionLog}${guardNote}${rivalNote}`,
 };
}
