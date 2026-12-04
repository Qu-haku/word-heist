import { BUTTON, FIELD, TILE } from './config.js';
import { backspace, clear, playEntry, selectTile, startRound, typeLetter } from './engine.js';

function contains(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}

export function attachInput(canvas, game, hooks = {}) {
  const changed = () => hooks.onChange?.();
  const advance = () => game.screen === 'play' ? playEntry(game) : startRound(game);

  function keydown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (event.key === 'Enter') {
      if (!event.repeat) advance();
    } else if (game.screen === 'play') {
      if (event.key === 'Backspace') backspace(game);
      else if (event.key === 'Escape') clear(game);
      else if (/^[a-z]$/i.test(event.key)) typeLetter(game, event.key);
      else return;
    } else return;
    event.preventDefault();
    changed();
  }

  function click(event) {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * FIELD.width / bounds.width;
    const y = (event.clientY - bounds.top) * FIELD.height / bounds.height;
    if (game.screen === 'title' || game.screen === 'end') {
      const button = game.screen === 'title' ? BUTTON.start : BUTTON.again;
      if (!contains(button, x, y)) return;
      advance();
    } else if (contains(BUTTON.clear, x, y)) clear(game);
    else if (contains(BUTTON.back, x, y)) backspace(game);
    else if (contains(BUTTON.play, x, y)) advance();
    else {
      const stride = TILE.width + TILE.gap;
      const index = Math.floor((x - TILE.x) / stride);
      if (!game.rack[index] || !contains({ ...TILE, x: TILE.x + index * stride }, x, y)) return;
      selectTile(game, index);
    }
    changed();
  }

  window.addEventListener('keydown', keydown);
  canvas.addEventListener('click', click);
  return () => {
    window.removeEventListener('keydown', keydown);
    canvas.removeEventListener('click', click);
  };
}
