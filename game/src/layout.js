// Where everything sits on the 1280x720 field. One module owns the geometry so the renderer
// and the pointer input always agree about what a click hits.

import { FIELD } from './config.js';

const MAIN_LEFT = 60;
const MAIN_RIGHT = 860;
const MAIN_CENTRE = (MAIN_LEFT + MAIN_RIGHT) / 2;

export const SLOT_SIZE = 64;
export const SLOT_GAP = 10;
export const SLOT_Y = 250;

export const TILE_SIZE = 64;
export const TILE_GAP = 10;
export const TILE_Y = 360;

export const BUTTON_Y = 480;
export const BUTTON_HEIGHT = 52;
export const BUTTON_WIDTH = 150;
export const BUTTON_GAP = 20;

/** The answer slots, left to right, for `count` letters. */
export function slotRects(count) {
  const total = count * SLOT_SIZE + (count - 1) * SLOT_GAP;
  const x0 = MAIN_CENTRE - total / 2;
  return Array.from({ length: count }, (_, i) => ({
    x: x0 + i * (SLOT_SIZE + SLOT_GAP),
    y: SLOT_Y,
    w: SLOT_SIZE,
    h: SLOT_SIZE,
  }));
}

/** The letter tiles on the rack, in rack order. */
export function tileRects(count) {
  const total = count * TILE_SIZE + (count - 1) * TILE_GAP;
  const x0 = MAIN_CENTRE - total / 2;
  return Array.from({ length: count }, (_, i) => ({
    x: x0 + i * (TILE_SIZE + TILE_GAP),
    y: TILE_Y,
    w: TILE_SIZE,
    h: TILE_SIZE,
  }));
}

/** The three action buttons: shuffle, hint, skip. */
export function buttonRects() {
  const total = 3 * BUTTON_WIDTH + 2 * BUTTON_GAP;
  const x0 = MAIN_CENTRE - total / 2;
  return [
    { x: x0, y: BUTTON_Y, w: BUTTON_WIDTH, h: BUTTON_HEIGHT, action: 'shuffle', label: 'SHUFFLE' },
    { x: x0 + BUTTON_WIDTH + BUTTON_GAP, y: BUTTON_Y, w: BUTTON_WIDTH, h: BUTTON_HEIGHT, action: 'hint', label: 'HINT' },
    { x: x0 + 2 * (BUTTON_WIDTH + BUTTON_GAP), y: BUTTON_Y, w: BUTTON_WIDTH, h: BUTTON_HEIGHT, action: 'skip', label: 'SKIP' },
  ];
}

/** The tower's column on the right of the field. */
export function towerRect() {
  return { x: 900, y: 110, w: 320, h: 520 };
}

/** The whole field, for a canvas that letterboxes it. */
export function fieldRect() {
  return { x: 0, y: 0, w: FIELD.width, h: FIELD.height };
}

export function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}
