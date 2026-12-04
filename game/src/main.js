import { STEP_SECONDS } from './config.js';
import { createGame, step } from './engine.js';
import { attachInput } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const query = new URLSearchParams(window.location.search);
const shot = query.get('shot');
const requestedSeed = query.get('seed');
const seed = requestedSeed?.trim() && Number.isSafeInteger(Number(requestedSeed)) ? Number(requestedSeed) : 1;
const game = createGame(seed);

if (['title', 'play', 'end'].includes(shot)) {
  stageShot(game, shot);
  draw(ctx, game);
} else {
  attachInput(canvas, game, { onChange: () => draw(ctx, game) });
  draw(ctx, game);
  let previous;
  let pending = 0;
  function frame(now) {
    if (previous !== undefined) pending += (now - previous) / 1000;
    previous = now;
    while (pending >= STEP_SECONDS) {
      step(game, STEP_SECONDS);
      pending -= STEP_SECONDS;
    }
    draw(ctx, game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
