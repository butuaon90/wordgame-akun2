// Ghost Trail boot: read the puzzle and the screenshot mode from the query
// string, start the game, and expose it for the playtests.
import { createGame } from './render.js';
import { stageGame } from './stage.js';

const params = new URLSearchParams(location.search);
const seed = Number.parseInt(params.get('seed') ?? '0', 10) || 0;
const shot = params.get('shot');
const root = document.getElementById('app');

const game = shot ? stageGame(root, shot, seed) : createGame(root, seed);
window.__ghosttrail = game;
