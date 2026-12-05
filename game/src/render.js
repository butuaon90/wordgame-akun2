// Ghost Trail rendering: draws the letter grid, the clue and the feedback
// from the rules state, and wires mouse + touch input to the rules.
import {
  GRID_SIZE, cellLetter, clearTrail, newGame, starCount, stepBack, stepOnto,
  trailText,
} from './rules.js';

export function createGame(root, puzzleIndex) {
  let state = newGame(puzzleIndex);
  const doc = root.ownerDocument ?? root;

  const gridEl = root.querySelector('#grid');
  const clueTextEl = root.querySelector('#clueText');
  const clueLenEl = root.querySelector('#clueLen');
  const trailWordEl = root.querySelector('#trailWord');
  const trailHintEl = root.querySelector('#trailHint');
  const messageEl = root.querySelector('#message');
  const movesEl = root.querySelector('#moves');
  const lanternsEl = root.querySelector('#lanterns');
  const progressEl = root.querySelector('#progress');
  const puzzleNoEl = root.querySelector('#puzzleNo');
  const helpOverlay = root.querySelector('#helpOverlay');
  const winOverlay = root.querySelector('#winOverlay');
  const overOverlay = root.querySelector('#overOverlay');
  const winStarsEl = root.querySelector('#winStars');
  const winTextEl = root.querySelector('#winText');
  const overTextEl = root.querySelector('#overText');
  const statusEl = root.querySelector('#status');

  const tiles = [];
  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const tile = doc.createElement('div');
      tile.className = 'tile';
      tile.setAttribute('role', 'gridcell');
      tile.addEventListener('click', () => {
        doStep(row, col, tile);
      });
      gridEl.appendChild(tile);
      tiles.push(tile);
    }
  }

  function render() {
    const start = state.puzzle.path[0];
    tiles.forEach((tile, index) => {
      const row = Math.floor(index / GRID_SIZE);
      const col = index % GRID_SIZE;
      const onTrailAt = state.trail.findIndex(([r, c]) => r === row && c === col);
      tile.textContent = cellLetter(state, row, col);
      tile.classList.toggle('ontrail', onTrailAt !== -1);
      tile.classList.toggle('start', row === start[0] && col === start[1]);
      const star = tile.querySelector('.star');
      if (row === start[0] && col === start[1] && !star) {
        const badge = doc.createElement('span');
        badge.className = 'star';
        badge.textContent = '★';
        tile.appendChild(badge);
      }
      const order = tile.querySelector('.order');
      if (onTrailAt !== -1) {
        if (!order) {
          const badge = doc.createElement('span');
          badge.className = 'order';
          badge.textContent = String(onTrailAt + 1);
          tile.appendChild(badge);
        } else {
          order.textContent = String(onTrailAt + 1);
        }
      } else if (order) {
        order.remove();
      }
    });
    clueTextEl.textContent = state.puzzle.clue;
    clueLenEl.textContent = `${state.puzzle.word.length} letters · starts on the ★ tile`;
    trailWordEl.textContent = trailText(state) || '·';
    trailHintEl.textContent = state.trail.length === 0
      ? 'Start on the ★ tile.'
      : `${state.trail.length} of ${state.puzzle.word.length} letters — click the last tile to step back.`;
    messageEl.textContent = state.message || 'Click the ★ tile, then step to neighbouring letters.';
    messageEl.className = state.messageKind === 'bad' ? 'bad' : state.messageKind === 'good' ? 'good' : '';
    messageEl.id = 'message';
    movesEl.textContent = String(state.moves);
    lanternsEl.textContent = '●'.repeat(state.lanterns) + '○'.repeat(3 - state.lanterns);
    progressEl.textContent = `Trail ${state.trail.length} / ${state.puzzle.word.length} letters`;
    puzzleNoEl.textContent = String(state.puzzleIndex + 1);
    statusEl.textContent = state.message;
    if (state.won) showWin();
    if (state.over) showOver();
  }

  function say(text, kind) {
    state.message = text;
    state.messageKind = kind || '';
  }

  function flashDead(tile) {
    tile.classList.remove('dead');
    void tile.offsetWidth;
    tile.classList.add('dead');
  }

  function showWin() {
    const stars = starCount(state);
    winStarsEl.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    winTextEl.textContent = `The hidden word was ${state.puzzle.word} — ${state.puzzle.clue} Solved in ${state.moves} moves with ${state.lanterns} lantern${state.lanterns === 1 ? '' : 's'} still burning.`;
    winOverlay.hidden = false;
  }

  function showOver() {
    overTextEl.textContent = `The hidden word was ${state.puzzle.word} — ${state.puzzle.clue} The lanterns are out, but the trail is still there. Try it again.`;
    overOverlay.hidden = false;
  }

  function doStep(row, col, tile) {
    const result = stepOnto(state, row, col);
    if (result === 'start') say(`${cellLetter(state, row, col)} — a start. The trail must stay a real word-start.`, '');
    else if (result === 'step') say(`${trailText(state)}… still a real word-start. Keep going.`, '');
    else if (result === 'dead') { say('Dead end — no word grows that way. The step is refused.', 'bad'); flashDead(tile); }
    else if (result === 'far') say('Too far — trails only step to a neighbouring tile.', 'bad');
    else if (result === 'used') say('That tile is already on your trail.', 'bad');
    else if (result === 'back') say('Stepped back.', '');
    else if (result === 'wrong-word') say(`A real word — but not the one the clue means. A lantern goes out. ${state.lanterns} left.`, 'bad');
    else if (result === 'not-word') say(`Not a word at all. A lantern goes out. ${state.lanterns} left.`, 'bad');
    else if (result === 'win') say(`${state.puzzle.word} — the hidden word!`, 'good');
    else if (result === 'over') say('Out of lanterns — the trail goes dark.', 'bad');
    render();
  }

  function reset(puzzleIndexNext) {
    state = newGame(puzzleIndexNext);
    winOverlay.hidden = true;
    overOverlay.hidden = true;
    render();
  }

  root.querySelector('#backBtn').addEventListener('click', () => { stepBack(state); say('Stepped back.', ''); render(); });
  root.querySelector('#clearBtn').addEventListener('click', () => { clearTrail(state); say('Trail cleared. Start again on the ★ tile.', ''); render(); });
  root.querySelector('#helpBtn').addEventListener('click', () => { helpOverlay.hidden = false; });
  root.querySelector('#playBtn').addEventListener('click', () => { helpOverlay.hidden = true; });
  root.querySelector('#newBtn').addEventListener('click', () => reset(state.puzzleIndex + 1));
  root.querySelector('#nextBtn').addEventListener('click', () => reset(state.puzzleIndex + 1));
  root.querySelector('#againBtn').addEventListener('click', () => reset(state.puzzleIndex));
  root.querySelector('#retryBtn').addEventListener('click', () => reset(state.puzzleIndex));
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === 'Escape') {
      helpOverlay.hidden = true;
      if (!state.won && !state.over) { winOverlay.hidden = true; overOverlay.hidden = true; }
    }
  });

  render();
  return {
    get state() { return state; },
    render,
    reset,
    doStepAt(row, col) { doStep(row, col, tiles[row * GRID_SIZE + col]); },
    showHelp() { helpOverlay.hidden = false; },
    hideHelp() { helpOverlay.hidden = true; },
  };
}
