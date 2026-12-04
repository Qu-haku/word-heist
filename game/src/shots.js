import {
  LENGTH_BONUS, LETTER_VALUES, ROUND_SECONDS, SHOT_BOARD_WORDS, SHOT_PLAY_INTERVAL,
  SHOT_SECONDS_LEFT, STEP_SECONDS,
} from './config.js';
import { clear, isOnBoard, playEntry, startRound, stealTarget, step, typeLetter } from './engine.js';
import { pick } from './random.js';

function scriptedPlay(game, word) {
  clear(game);
  for (const letter of word) typeLetter(game, letter);
  return playEntry(game);
}

function advanceTo(game, secondsLeft) {
  while (game.clock - secondsLeft > 1e-9) {
    step(game, Math.min(STEP_SECONDS, game.clock - secondsLeft));
  }
}

function scoreWord(word) {
  return [...word].reduce((score, letter) => score + LETTER_VALUES[letter], LENGTH_BONUS[word.length] ?? 0);
}

function stageRound(game, stopAt, requireSteal) {
  startRound(game);
  const slots = Math.ceil((ROUND_SECONDS - stopAt) / SHOT_PLAY_INTERVAL);
  for (let slot = slots - 1; slot >= 0; slot--) {
    const secondsLeft = stopAt + slot * SHOT_PLAY_INTERVAL;
    advanceTo(game, secondsLeft);
    if (game.screen === 'end') break;
    const available = game.candidates.filter(word => !isOnBoard(game, word));
    const steals = available.filter(word => stealTarget(word, game.rex.board));
    if (requireSteal && slot === 0) {
      if (game.you.board.length + 1 < SHOT_BOARD_WORDS ||
          game.rex.board.length - 1 < SHOT_BOARD_WORDS || !steals.length) return false;
      return scriptedPlay(game, pick(steals, game.random));
    }
    const goForSteal = steals.length && game.random() < 0.65;
    const choices = goForSteal ? steals : available;
    choices.sort((a, b) => scoreWord(b) - scoreWord(a));
    const word = pick(choices.slice(0, goForSteal ? 3 : 5), game.random);
    if (word) scriptedPlay(game, word);
  }
  return true;
}

export function stageShot(game, name) {
  if (name === 'title') {
    game.screen = 'title';
  } else if (name === 'play') {
    // Each retry is a real round from the same seeded random stream.
    for (let attempt = 0; attempt < 128; attempt++) {
      if (stageRound(game, SHOT_SECONDS_LEFT, true)) return;
    }
    throw new Error('Could not stage a round with two populated boards and a steal');
  } else if (name === 'end') {
    for (let attempt = 0; attempt < 200; attempt++) {
      stageRound(game, 0, false);
      if (Math.abs(game.result.margin) <= 45 && game.you.stats.steals >= 1 &&
          game.rex.stats.steals >= 1 && game.you.board.length >= 5 &&
          game.rex.board.length >= 5) return;
    }
  }
}
