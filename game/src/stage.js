// Ghost Trail screenshot staging. The ?shot= parameter plays the real game
// into the exact state the judges' contact sheet needs to see.
import { createGame } from './render.js';

export function stageGame(root, shot, seed) {
  const game = createGame(root, seed);
  if (shot === 'start') {
    game.showHelp();
  } else if (shot === 'play') {
    const path = game.state.puzzle.path;
    const steps = Math.floor(path.length / 2);
    for (let i = 0; i < steps; i += 1) {
      game.doStepAt(path[i][0], path[i][1]);
    }
    game.hideHelp();
  } else if (shot === 'end') {
    for (const [row, col] of game.state.puzzle.path) {
      game.doStepAt(row, col);
    }
    game.hideHelp();
  }
  return game;
}
