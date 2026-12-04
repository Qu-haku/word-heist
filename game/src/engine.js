import {
  BANNER_SECONDS, ERROR_SECONDS, FEED_LIMIT, GRADE_MARGIN, LENGTH_BONUS,
  LETTER_VALUES, MIN_LENGTH, RACK_SIZE, RIVAL, ROUND_SECONDS, SHAKE_SECONDS,
} from './config.js';
import { mulberry32, pick, shuffle } from './random.js';
import { ALL_WORDS, RACKS, fitsLetters, formableWords, letterCounts } from './words.js';

const names = { you: 'YOU', rex: 'REX' };
const opponent = { you: 'rex', rex: 'you' };
const newStats = () => ({ played: 0, steals: 0, best: null, longest: null, fullRacks: 0 });
const newSide = () => ({ board: [], score: 0, stats: newStats() });

export function createGame(seed = 1) {
  return {
    screen: 'title', random: mulberry32(seed), rack: [], candidates: [], entry: [],
    you: newSide(), rex: newSide(), feed: [], banner: null, feedback: null,
    shake: 0, clock: ROUND_SECONDS, rivalTimer: 0, result: null,
  };
}

function rivalDelay(game) {
  return RIVAL.minDelay + game.random() * (RIVAL.maxDelay - RIVAL.minDelay);
}

export function startRound(game) {
  const letters = pick(RACKS, game.random);
  Object.assign(game, {
    screen: 'play', rack: shuffle(letters, game.random).map(letter => ({
      letter, value: LETTER_VALUES[letter],
    })),
    candidates: formableWords(letters), entry: [], you: newSide(), rex: newSide(),
    feed: [], banner: null, feedback: null, shake: 0, clock: ROUND_SECONDS,
    rivalTimer: rivalDelay(game), result: null,
  });
}

function flash(game, message) {
  game.feedback = { text: message, seconds: ERROR_SECONDS, error: true };
  game.shake = SHAKE_SECONDS;
  return false;
}

export function selectTile(game, index) {
  if (game.screen !== 'play' || !game.rack[index]) return false;
  if (game.entry.includes(index)) return flash(game, 'NOT ENOUGH TILES');
  game.entry.push(index);
  game.feedback = null;
  game.shake = 0;
  return true;
}

export function typeLetter(game, letter) {
  if (game.screen !== 'play' || !/^[a-z]$/i.test(letter)) return false;
  const index = game.rack.findIndex((tile, i) => tile.letter === letter.toLowerCase() && !game.entry.includes(i));
  return index === -1 ? flash(game, 'NOT ENOUGH TILES') : selectTile(game, index);
}

export function backspace(game) {
  if (game.screen === 'play') {
    game.entry.pop();
    game.feedback = null;
    game.shake = 0;
  }
}

export function clear(game) {
  if (game.screen === 'play') {
    game.entry.length = 0;
    game.feedback = null;
    game.shake = 0;
  }
}

export function wordPoints(word) {
  return [...word].reduce((points, letter) => points + LETTER_VALUES[letter], LENGTH_BONUS[word.length] ?? 0);
}

export function isOnBoard(game, word) {
  return game.you.board.some(chip => chip.word === word) || game.rex.board.some(chip => chip.word === word);
}

export function stealTarget(word, board) {
  const available = letterCounts(word);
  let target = null;
  for (const chip of board) {
    if (chip.word.length < word.length && (!target || chip.points > target.points) &&
        fitsLetters(chip.word, available)) target = chip;
  }
  return target;
}

export function playWord(game, side, word) {
  if (game.screen !== 'play') return false;
  const reject = message => side === 'you' ? flash(game, message) : false;
  if (word.length < MIN_LENGTH) return reject('TOO SHORT — 3+ LETTERS');
  if (!fitsLetters(word, letterCounts(game.rack.map(tile => tile.letter)))) return reject('NOT ENOUGH TILES');
  if (!ALL_WORDS.has(word)) return reject('NOT IN THE WORD LIST');
  if (isOnBoard(game, word)) return reject('ALREADY ON THE BOARD');

  const player = game[side];
  const victim = game[opponent[side]];
  const target = stealTarget(word, victim.board);
  const points = wordPoints(word);
  const fullRack = word.length === RACK_SIZE;
  const chip = { word, points };
  player.board.push(chip);
  player.score += points;
  player.stats.played++;
  if (fullRack) player.stats.fullRacks++;
  if (!player.stats.best || points > player.stats.best.points) player.stats.best = chip;
  if (!player.stats.longest || word.length > player.stats.longest.word.length) player.stats.longest = chip;

  let message = `${names[side]} PLAYED ${word.toUpperCase()} +${points}`;
  if (fullRack) message += ' · FULL RACK';
  if (target) {
    victim.board.splice(victim.board.indexOf(target), 1);
    victim.score -= target.points;
    player.score += target.points;
    player.stats.steals++;
    const victimName = side === 'you' ? "REX'S" : 'YOUR';
    const headline = `${names[side]} STOLE ${victimName} ${target.word.toUpperCase()}! +${points + target.points}`;
    game.banner = { text: headline, seconds: BANNER_SECONDS };
    message = `${headline} · ${word.toUpperCase()}${fullRack ? ' · FULL RACK' : ''}`;
  }
  game.feed.unshift({ text: message, side, steal: Boolean(target) });
  if (game.feed.length > FEED_LIMIT) game.feed.pop();
  if (side === 'you') {
    clear(game);
    game.feedback = { text: message, seconds: ERROR_SECONDS, error: false };
  }
  return true;
}

export function playEntry(game, side = 'you') {
  return playWord(game, side, game.entry.map(index => game.rack[index].letter).join(''));
}

function playRival(game) {
  const available = game.candidates.filter(word => !isOnBoard(game, word));
  const steals = available.filter(word => stealTarget(word, game.you.board));
  const choices = steals.length && game.random() < 0.4 ? steals : available;
  const preferred = choices.filter(word => game.clock > RIVAL.lateSeconds
    ? word.length >= RIVAL.earlyMin && word.length <= RIVAL.earlyMax
    : word.length >= RIVAL.lateMin);
  const word = pick(preferred.length ? preferred : choices, game.random);
  if (word) playWord(game, 'rex', word);
}

function finishRound(game) {
  const margin = game.you.score - game.rex.score;
  const grade = margin >= GRADE_MARGIN.S ? 'S' : margin >= GRADE_MARGIN.A ? 'A'
    : margin > 0 ? 'B' : margin === 0 ? 'C' : 'D';
  game.result = { margin, grade, winner: margin > 0 ? 'you' : margin < 0 ? 'rex' : null };
  game.screen = 'end';
}

export function step(game, dt) {
  if (game.screen !== 'play' || !Number.isFinite(dt) || dt <= 0) return;
  let remaining = dt;
  while (remaining > 0 && game.screen === 'play') {
    const elapsed = Math.min(remaining, game.clock, game.rivalTimer);
    remaining -= elapsed;
    game.clock -= elapsed;
    game.rivalTimer -= elapsed;
    game.shake = Math.max(0, game.shake - elapsed);
    for (const key of ['feedback', 'banner']) {
      if (game[key] && (game[key].seconds -= elapsed) <= 1e-9) game[key] = null;
    }
    if (game.clock <= 1e-9) {
      game.clock = 0;
      finishRound(game);
    } else if (game.rivalTimer <= 1e-9) {
      playRival(game);
      game.rivalTimer = rivalDelay(game);
    }
  }
}
