// Keyboard and pointer input. Letters type into the answer slots, Enter climbs, Backspace
// takes a letter back; the three buttons and the tiles are clicked. On the title and end
// screens any key or click starts (or restarts) the climb.

import { FIELD } from './config.js';
import {
  PHASE_OVER,
  PHASE_PLAY,
  PHASE_TITLE,
  PHASE_WIN,
  placeLetter,
  removeLast,
  removeSlot,
  shuffleTiles,
  skipFloor,
  startRun,
  submitAnswer,
  useHint,
} from './wordspire.js';
import { buttonRects, inside, slotRects, tileRects } from './layout.js';

export function createInput(canvas, game) {
  const toField = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  };

  const click = (x, y) => {
    if (game.phase === PHASE_TITLE) {
      startRun(game);
      return;
    }
    if (game.phase === PHASE_WIN || game.phase === PHASE_OVER) {
      startRun(game);
      return;
    }
    if (game.phase !== PHASE_PLAY) return;
    const buttons = buttonRects();
    for (const button of buttons) {
      if (inside(button, x, y)) {
        if (button.action === 'shuffle') shuffleTiles(game);
        if (button.action === 'hint') useHint(game);
        if (button.action === 'skip') skipFloor(game);
        return;
      }
    }
    const slots = slotRects(game.slots.length);
    for (let i = 0; i < slots.length; i += 1) {
      if (inside(slots[i], x, y)) {
        removeSlot(game, i);
        return;
      }
    }
    const tiles = tileRects(game.tiles.length);
    for (let i = 0; i < tiles.length; i += 1) {
      if (inside(tiles[i], x, y) && !game.tiles[i].used) {
        placeLetter(game, game.tiles[i].letter);
        return;
      }
    }
  };

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (game.phase === PHASE_TITLE && (event.code === 'Space' || event.code === 'Enter')) {
      event.preventDefault();
      startRun(game);
      return;
    }
    if ((game.phase === PHASE_WIN || game.phase === PHASE_OVER) && (event.code === 'KeyR' || event.code === 'Space' || event.code === 'Enter')) {
      event.preventDefault();
      startRun(game);
      return;
    }
    if (game.phase !== PHASE_PLAY) return;
    if (event.code === 'Enter') {
      event.preventDefault();
      submitAnswer(game);
    } else if (event.code === 'Backspace') {
      event.preventDefault();
      removeLast(game);
    } else if (/^Key[A-Z]$/.test(event.code)) {
      placeLetter(game, event.code.slice(3));
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toField(event);
    click(point.x, point.y);
  });
}
