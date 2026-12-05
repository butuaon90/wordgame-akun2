// Ghost Trail rules: the pure game state. No DOM here, so the same logic
// drives the mouse game, the screenshot staging, and the playtests.
import { PUZZLES, WORDLIST } from './words.js';

export const GRID_SIZE = 6;
export const MAX_LANTERNS = 3;

const WORD_SET = new Set(WORDLIST);

/** True when the trail-so-far can still grow into a known word. */
export function isLivePrefix(text) {
  if (text.length === 0) return true;
  if (WORD_SET.has(text)) return true;
  for (const word of WORDLIST) {
    if (word.startsWith(text)) return true;
  }
  return false;
}

/** A fresh state for puzzle `index` (wraps around the bank). */
export function newGame(index) {
  const puzzle = PUZZLES[index % PUZZLES.length];
  return {
    puzzleIndex: index % PUZZLES.length,
    puzzle,
    trail: [],
    lanterns: MAX_LANTERNS,
    moves: 0,
    won: false,
    over: false,
    message: '',
    messageKind: '',
  };
}

export function cellLetter(state, row, col) {
  return state.puzzle.grid[row][col];
}

export function trailText(state) {
  return state.trail.map(([r, c]) => cellLetter(state, r, c)).join('');
}

function sameCell(a, b) {
  return a[0] === b[0] && a[1] === b[1];
}

function isNeighbour(a, b) {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
}

/**
 * Try to step onto `cell`. Returns one of:
 * 'start' (trail begun), 'step' (trail grew), 'dead' (refused: no word grows
 * that way), 'far' (not a neighbour of the trail end), 'used' (already on the
 * trail), 'wrong-word' (a real word, but not the clue's), 'not-word', 'win',
 * 'over' (last lantern spent). Stepping is refused before it costs anything.
 */
export function stepOnto(state, row, col) {
  if (state.won || state.over) return 'over';
  const cell = [row, col];
  if (state.trail.length === 0) {
    if (!sameCell(cell, state.puzzle.path[0])) return 'far';
    state.trail.push(cell);
    state.moves += 1;
    return 'start';
  }
  const last = state.trail[state.trail.length - 1];
  if (sameCell(cell, last)) {
    state.trail.pop();
    return 'back';
  }
  if (state.trail.some((step) => sameCell(step, cell))) return 'used';
  if (!isNeighbour(last, cell)) return 'far';
  const next = trailText(state) + cellLetter(state, row, col);
  if (!isLivePrefix(next)) return 'dead';
  state.trail.push(cell);
  state.moves += 1;
  if (state.trail.length === state.puzzle.word.length) return finishTrail(state);
  return 'step';
}

/** Judge a completed trail and spend a lantern when it misses. */
function finishTrail(state) {
  const text = trailText(state);
  if (text === state.puzzle.word) {
    state.won = true;
    return 'win';
  }
  state.lanterns -= 1;
  state.trail = [];
  if (state.lanterns <= 0) {
    state.over = true;
    return 'over';
  }
  return WORD_SET.has(text) ? 'wrong-word' : 'not-word';
}

/** Step back one tile, if the trail has any. */
export function stepBack(state) {
  if (state.won || state.over) return;
  state.trail.pop();
}

/** Clear the whole trail without penalty. */
export function clearTrail(state) {
  if (state.won || state.over) return;
  state.trail = [];
}

/** Stars for the end screen: one per lantern still burning. */
export function starCount(state) {
  return Math.max(1, state.lanterns);
}
