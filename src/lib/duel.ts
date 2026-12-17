export type DuelMove = 'attack' | 'guard' | 'chakra' | 'counter';
export type RivalStyle = 'assault' | 'guardian' | 'tactician';
export const RIVAL_STYLES: Record<RivalStyle, { label: string; description: string }> = {
 assault: { label: 'Assaut', description: 'Pression rapide · frappe puissante un tour sur deux.' },
 guardian: { label: 'Gardien', description: 'Défense renforcée · bloque certains coups et frappe moins souvent fort.' },
 tactician: { label: 'Tacticien', description: 'Rythme équilibré · alternance de garde et de frappes puissantes.' },
};
export const TOWER_FLOORS = 5;
export type DuelState = { towerFloor?: number; enemyMaxHp?: number; hp: number; enemyHp: number; energy: number; turn: number; log: string; result: 'playing' | 'won' | 'lost'; effect: DuelMove | null; combo: number; rivalGuarding: boolean; rivalStyle: RivalStyle };
export const newDuel = (rivalStyle: RivalStyle = 'tactician'): DuelState => ({ hp: 100, enemyHp: 100, energy: 3, turn: 1, log: `Un rival ${RIVAL_STYLES[rivalStyle].label.toLowerCase()} vous défie !`, result: 'playing', effect: null, combo: 0, rivalGuarding: false, rivalStyle });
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
 const strong = isRivalStrongTurn(state.turn, state.rivalStyle);
 const rivalGuarding = isRivalGuardingTurn(state.turn, state.rivalStyle);
 if (move === 'chakra' && state.energy < 2) return state;
 if (move === 'counter' && (!strong || state.energy < 1)) return state;
 const combo = move === 'attack' ? Math.min(3, state.combo + 1) : 0;
 const rawDamage = move === 'counter' ? 28 : move === 'chakra' ? 32 : move === 'attack' ? 18 + Math.max(0, combo - 1) * 4 : 0;
 const enemyDamage = rivalGuarding && move !== 'chakra' && move !== 'counter' ? Math.floor(rawDamage / 2) : rawDamage;
 const enemyHp = Math.max(0, state.enemyHp - enemyDamage);
 const damage = enemyHp === 0 || move === 'counter' ? 0 : move === 'guard' ? 4 : strong ? 24 : 14;
 const hp = Math.max(0, state.hp - damage);
 const result = enemyHp === 0 ? 'won' : hp === 0 ? 'lost' : 'playing';
 const energy = Math.max(0, Math.min(5, state.energy + (move === 'guard' ? 2 : move === 'chakra' ? -2 : move === 'counter' ? -1 : 1)));
 const actionLog = move === 'counter' ? 'Contre parfait ! Vous déjouez la frappe puissante et ripostez : −28 PV.' : move === 'guard' ? 'Garde ! Le chakra se régénère.' : move === 'chakra' ? 'Orbe de chakra ! −32 PV.' : `Taijutsu ! −${18 + Math.max(0, combo - 1) * 4} PV${combo > 1 ? ` · combo x${combo}` : ''}.`;
 const guardNote = rivalGuarding && move !== 'chakra' && move !== 'counter' ? ' Le rival bloque une partie de l’impact.' : '';
 return { ...state, hp, enemyHp, energy, turn: state.turn + 1, result, effect: move, combo, rivalGuarding, rivalStyle: state.rivalStyle,
  log: result === 'won' ? 'Victoire ! Le rival s’incline.' : result === 'lost' ? 'Votre shinobi est épuisé…' : `${actionLog}${guardNote} ${move === 'counter' ? '' : `Le rival ${strong ? 'frappe fort' : 'riposte'} : −${damage} PV.`}` };
}

/** Practice only: no currency, XP or saved progression. */
export function newTowerDuel(floor = 1): DuelState {
 const safeFloor = Number.isFinite(floor) ? Math.max(1, Math.min(TOWER_FLOORS, Math.floor(floor))) : 1;
 const styles: RivalStyle[] = ['assault', 'guardian', 'tactician', 'guardian', 'tactician'];
 const enemyMaxHp = 100 + (safeFloor - 1) * 10;
 return { ...newDuel(styles[safeFloor - 1] ?? 'tactician'), towerFloor: safeFloor, enemyHp: enemyMaxHp, enemyMaxHp, log: `Tour des Épreuves · étage ${safeFloor}/${TOWER_FLOORS}. Chaque étage restaure vos PV et votre chakra.` };
}
export function advanceTower(state: DuelState): DuelState {
 return state.result === 'won' && state.towerFloor && state.towerFloor < TOWER_FLOORS ? newTowerDuel(state.towerFloor + 1) : state;
}
