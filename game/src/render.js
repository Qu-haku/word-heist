import { BUTTON, CLOCK_WARNING, COLOR, FIELD, FONT, ROUND_SECONDS, TILE } from './config.js';

function rect(ctx, x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function text(ctx, value, x, y, size, color = COLOR.text, options = {}) {
  const { align = 'left', weight = 700, maxWidth } = options;
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (maxWidth === undefined) ctx.fillText(String(value), x, y);
  else ctx.fillText(String(value), x, y, maxWidth);
}

function button(ctx, geometry, label, color = COLOR.edge) {
  const { x, y, width, height } = geometry;
  rect(ctx, x, y, width, height, color);
  text(ctx, label, x + width / 2, y + height / 2, height >= 50 ? 23 : 18,
    color === COLOR.edge ? COLOR.text : COLOR.ink, { align: 'center', weight: 850 });
}

function drawTitle(ctx) {
  rect(ctx, 64, 115, 82, 8, COLOR.you);
  rect(ctx, 154, 115, 36, 8, COLOR.rex);
  text(ctx, 'WORD', 60, 222, 111, COLOR.text, { weight: 950 });
  text(ctx, 'HEIST', 60, 333, 111, COLOR.you, { weight: 950 });
  text(ctx, 'The anagram race you can rob.', 65, 422, 29);
  button(ctx, BUTTON.start, 'START ROUND', COLOR.you);
  text(ctx, 'Press Enter to start', 65, 620, 19, COLOR.muted);

  rect(ctx, 594, 85, 622, 550, COLOR.panel);
  rect(ctx, 594, 85, 622, 5, COLOR.rex);
  text(ctx, 'HOW TO PLAY', 627, 142, 32, COLOR.text, { weight: 900 });
  text(ctx, 'Build words from a shared rack', 627, 204, 24, COLOR.you);
  text(ctx, 'You and REX have the same seven tiles and 90 seconds.', 627, 238, 19);
  text(ctx, 'Use each tile once to make a dictionary word of 3+ letters.', 627, 266, 19);
  text(ctx, 'Play words that are absent from both boards.', 627, 294, 19);
  text(ctx, 'Steal for bonus points', 627, 349, 24, COLOR.steal);
  text(ctx, 'Use all the letters of a rival word plus at least one more.', 627, 383, 19);
  text(ctx, 'You take their highest-value match and its points.', 627, 411, 19);
  text(ctx, 'Longer words earn bonuses. The higher score wins.', 627, 439, 19);
  rect(ctx, 627, 474, 556, 1, COLOR.edge);
  text(ctx, 'Type letters or click tiles', 627, 515, 22);
  text(ctx, 'ENTER  Play      BACKSPACE  Delete      ESC  Clear', 627, 559, 18, COLOR.muted);
}

function wordGrid(ctx, board, x, y, width, height, color, preferredColumns) {
  if (!board.length) {
    text(ctx, 'No words yet', x + 12, y + 13, 16, COLOR.muted);
    return;
  }
  const columns = Math.min(board.length, Math.floor(width / 82),
    Math.max(preferredColumns, Math.ceil(board.length / Math.floor(height / 25))));
  const rows = Math.ceil(board.length / columns);
  const pitch = Math.min(32, height / rows);
  const columnWidth = width / columns;
  const size = Math.max(1, Math.min(17, pitch - 4, columnWidth / 6));
  board.forEach((chip, index) => {
    const left = x + index % columns * columnWidth;
    const top = y + Math.floor(index / columns) * pitch;
    const chipHeight = pitch - Math.min(3, pitch / 4);
    const middle = top + chipHeight / 2;
    rect(ctx, left, top, columnWidth - 4, chipHeight, COLOR.edge);
    text(ctx, chip.word.toUpperCase(), left + 6, middle, size, COLOR.text,
      { maxWidth: columnWidth - 39 });
    text(ctx, chip.points, left + columnWidth - 10, middle, size, color, { align: 'right' });
  });
}

function sideBoard(ctx, side, name, color, x) {
  rect(ctx, x, 126, 279, 552, COLOR.panel);
  rect(ctx, x, 126, 279, 4, color);
  text(ctx, name, x + 16, 158, 23, color, { weight: 900 });
  text(ctx, side.board.length, x + 263, 158, 16, COLOR.muted, { align: 'right' });
  wordGrid(ctx, side.board, x + 15, 185, 253, 474, color, side.board.length > 14 ? 2 : 1);
}

function drawPlay(ctx, game) {
  rect(ctx, 0, 0, FIELD.width, 103, COLOR.panel);
  text(ctx, 'YOU', 32, 28, 17, COLOR.you);
  text(ctx, game.you.score, 32, 68, 40, COLOR.you, { weight: 900 });
  text(ctx, 'WORD HEIST', 212, 54, 23, COLOR.text, { weight: 950 });
  text(ctx, 'REX', 1248, 28, 17, COLOR.rex, { align: 'right' });
  text(ctx, game.rex.score, 1248, 68, 40, COLOR.rex, { align: 'right', weight: 900 });
  const seconds = Math.ceil(game.clock - 1e-9);
  const clockColor = game.clock < CLOCK_WARNING ? COLOR.steal : COLOR.gold;
  text(ctx, `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
    640, 48, 48, clockColor, { align: 'center', weight: 900 });
  rect(ctx, 541, 82, 198, 4, COLOR.edge);
  rect(ctx, 541, 82, 198 * game.clock / ROUND_SECONDS, 4, clockColor);
  sideBoard(ctx, game.you, 'YOUR BOARD', COLOR.you, 30);
  sideBoard(ctx, game.rex, 'REX’S BOARD', COLOR.rex, 971);

  if (game.banner) {
    rect(ctx, 340, 140, 598, 62, COLOR.steal);
    text(ctx, game.banner.text, 639, 171, 28, COLOR.ink, { align: 'center', weight: 950, maxWidth: 566 });
  } else {
    text(ctx, 'SHARED RACK', 340, 189, 22, COLOR.muted);
    text(ctx, '5 LETTERS +3     6 +6     7 +12', 938, 189, 16, COLOR.muted, { align: 'right' });
  }

  game.rack.forEach((tile, index) => {
    const x = TILE.x + index * (TILE.width + TILE.gap);
    const used = game.entry.includes(index);
    rect(ctx, x, TILE.y, TILE.width, TILE.height, used ? COLOR.edge : COLOR.tile);
    const ink = used ? COLOR.muted : COLOR.ink;
    text(ctx, tile.letter.toUpperCase(), x + TILE.width / 2, TILE.y + 42, 49, ink,
      { align: 'center', weight: 900 });
    text(ctx, tile.value, x + TILE.width - 10, TILE.y + TILE.height - 14, 15, ink, { align: 'right' });
  });

  const shake = Math.sin(game.shake * 95) * game.shake * 27;
  const feedback = game.feedback;
  rect(ctx, 340 + shake, 345, 598, 63, feedback?.error ? COLOR.steal : COLOR.edge);
  rect(ctx, 342 + shake, 347, 594, 59, COLOR.panel);
  const entry = game.entry.map(index => game.rack[index].letter.toUpperCase()).join(' ');
  text(ctx, entry || 'Build a word', 639 + shake, 376, entry ? 36 : 23,
    entry ? COLOR.text : COLOR.muted, { align: 'center' });
  text(ctx, feedback?.text ?? '3+ letters to play', 639, 427, 16,
    feedback ? (feedback.error ? COLOR.steal : COLOR.you) : COLOR.muted, { align: 'center', maxWidth: 598 });

  button(ctx, BUTTON.clear, 'CLEAR');
  button(ctx, BUTTON.back, 'BACKSPACE');
  button(ctx, BUTTON.play, 'PLAY WORD  ↵', COLOR.you);
  text(ctx, 'ROUND FEED', 340, 522, 16, COLOR.muted);
  game.feed.forEach((event, index) => {
    const color = event.steal ? COLOR.steal : COLOR[event.side];
    const y = 546 + index * 26;
    rect(ctx, 340, y, 598, 23, COLOR.panel);
    rect(ctx, 340, y, 4, 23, color);
    text(ctx, event.text, 352, y + 12, 15, color, { maxWidth: 576 });
  });
}

function signed(number) {
  return number > 0 ? `+${number}` : String(number);
}

function drawEnd(ctx, game) {
  const { grade, margin, winner } = game.result;
  const winnerColor = winner ? COLOR[winner] : COLOR.text;
  text(ctx, winner === 'you' ? 'YOU WIN' : winner === 'rex' ? 'REX WINS' : 'DRAW', 640, 55, 54,
    winnerColor, { align: 'center', weight: 950 });
  text(ctx, 'WORD HEIST', 42, 53, 22, COLOR.muted, { weight: 900 });

  for (const [side, name, x] of [['you', 'YOU', 42], ['rex', 'REX', 856]]) {
    const color = COLOR[side];
    rect(ctx, x, 104, 382, 511, COLOR.panel);
    rect(ctx, x, 104, 382, 4, color);
    text(ctx, name, x + 17, 146, 25, color);
    text(ctx, game[side].score, x + 365, 146, 42, color, { align: 'right', weight: 900 });
    wordGrid(ctx, game[side].board, x + 16, 185, 354, 414, color, 2);
  }

  rect(ctx, 442, 104, 396, 511, COLOR.panel);
  text(ctx, 'YOUR GRADE', 464, 154, 20, COLOR.muted, { weight: 850 });
  text(ctx, grade, 814, 155, 62, COLOR.gold, { align: 'right', weight: 950 });
  text(ctx, 'YOU', 656, 219, 16, COLOR.you, { align: 'center' });
  text(ctx, 'REX', 774, 219, 16, COLOR.rex, { align: 'center' });
  const { you, rex } = game;
  const best = stats => stats.best ? `${stats.best.word.toUpperCase()} +${stats.best.points}` : '—';
  const longest = stats => stats.longest?.word.toUpperCase() ?? '—';
  const rows = [
    ['WORDS PLAYED', you.stats.played, rex.stats.played],
    ['STEALS', you.stats.steals, rex.stats.steals],
    ['BEST WORD', best(you.stats), best(rex.stats)],
    ['LONGEST WORD', longest(you.stats), longest(rex.stats)],
    ['FULL RACKS', you.stats.fullRacks, rex.stats.fullRacks],
    ['MARGIN', signed(margin), signed(-margin)],
  ];
  rows.forEach(([label, yourValue, rexValue], index) => {
    const y = 243 + index * 58;
    rect(ctx, 456, y, 368, 1, COLOR.edge);
    text(ctx, label, 464, y + 29, 15, COLOR.muted);
    text(ctx, yourValue, 656, y + 29, 16, COLOR.text, { align: 'center', maxWidth: 106 });
    text(ctx, rexValue, 774, y + 29, 16, COLOR.text, { align: 'center', maxWidth: 106 });
  });
  button(ctx, BUTTON.again, 'PLAY AGAIN', COLOR.you);
  text(ctx, 'Press Enter to play again', 640, 704, 16, COLOR.muted, { align: 'center' });
}

export function draw(ctx, game) {
  rect(ctx, 0, 0, FIELD.width, FIELD.height, COLOR.backdrop);
  if (game.screen === 'title') drawTitle(ctx);
  else if (game.screen === 'play') drawPlay(ctx, game);
  else drawEnd(ctx, game);
}
