// Every pixel WORDSPIRE draws: the title screen with its rules, the climb (clue, answer
// slots, letter rack, buttons, tower), the floor-clear celebration, and the two end screens.
// The field is a fixed 1280x720; the canvas letterboxes it to the window.

import { FIELD, FLOOR_SECONDS, FLOORS, PALETTE, FONT } from './config.js';
import {
  PHASE_CELEBRATE,
  PHASE_OVER,
  PHASE_PLAY,
  PHASE_TITLE,
  PHASE_WIN,
  currentFloor,
} from './wordspire.js';
import { buttonRects, slotRects, tileRects, towerRect } from './layout.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The letter this floor added: the one in this target but not in the last one. */
function newLetter(game) {
  if (game.floorIndex === 0) return null;
  const prev = game.chain.floors[game.floorIndex - 1].target.split('');
  const here = game.chain.floors[game.floorIndex].target.split('');
  for (const letter of here) {
    const at = prev.indexOf(letter);
    if (at === -1) return letter;
    prev.splice(at, 1);
  }
  return null;
}

function drawHeader(ctx, game) {
  ctx.fillStyle = PALETTE.accent;
  ctx.font = `800 30px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('WORDSPIRE', 40, 44);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 26px ${FONT}`;
  ctx.textAlign = 'center';
  const floorText = game.phase === PHASE_TITLE ? 'A TOWER OF WORDS' : `FLOOR ${Math.min(game.floorIndex + 1, FLOORS)} / ${FLOORS}`;
  ctx.fillText(floorText, FIELD.width / 2, 44);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = `800 26px ${FONT}`;
  ctx.fillText(`SCORE ${game.score}`, 1240, 32);
  ctx.fillStyle = game.lives > 1 ? PALETTE.bad : PALETTE.bad;
  ctx.font = `700 24px ${FONT}`;
  ctx.fillText(`♥`.repeat(game.lives) + `  BEST ${game.best}`, 1240, 62);
  ctx.textAlign = 'left';
}

function drawTimer(ctx, game) {
  const x = 40;
  const y = 84;
  const w = 820;
  const h = 10;
  const frac = Math.max(0, game.timeLeft / FLOOR_SECONDS);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.fillStyle = game.timeLeft < 10 ? PALETTE.timerLow : PALETTE.timer;
  if (frac > 0) {
    roundRect(ctx, x, y, w * frac, h, 5);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 18px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${Math.ceil(game.timeLeft)}s`, 884, y + h / 2);
  ctx.textAlign = 'left';
}

function drawTower(ctx, game) {
  const rect = towerRect();
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, rect.x, rect.y - 30, rect.w, rect.h + 30, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = `800 22px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▲  SUMMIT', rect.x + rect.w / 2, rect.y - 8);
  const brickH = 72;
  const gap = 8;
  for (let i = 0; i < FLOORS; i += 1) {
    const floorNo = FLOORS - i;
    const y = rect.y + 16 + i * (brickH + gap);
    const climbed = game.climbed[floorNo - 1];
    const isCurrent = floorNo - 1 === game.floorIndex && (game.phase === PHASE_PLAY || game.phase === PHASE_CELEBRATE);
    ctx.fillStyle = climbed ? PALETTE.towerDone : PALETTE.towerBrick;
    roundRect(ctx, rect.x + 16, y, rect.w - 32, brickH, 10);
    ctx.fill();
    if (isCurrent) {
      ctx.strokeStyle = PALETTE.teal;
      ctx.lineWidth = 3;
      roundRect(ctx, rect.x + 16, y, rect.w - 32, brickH, 10);
      ctx.stroke();
    }
    ctx.fillStyle = climbed ? '#23263a' : PALETTE.muted;
    ctx.font = `800 24px ${FONT}`;
    if (climbed) {
      ctx.fillText(`${floorNo} · ${climbed.word}${climbed.skipped ? '  (skipped)' : ''}`, rect.x + rect.w / 2, y + brickH / 2);
    } else if (isCurrent) {
      ctx.fillStyle = PALETTE.teal;
      ctx.fillText(`${floorNo} · YOU ARE HERE`, rect.x + rect.w / 2, y + brickH / 2);
    } else {
      ctx.fillText(`${floorNo} · ?`, rect.x + rect.w / 2, y + brickH / 2);
    }
  }
  ctx.textAlign = 'left';
}

function drawClue(ctx, game) {
  const floor = currentFloor(game);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 20px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('CLUE', 60, 140);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 30px ${FONT}`;
  const lines = wrapText(ctx, `“${floor.clue}”`, 800);
  lines.forEach((line, i) => ctx.fillText(line, 60, 172 + i * 36));
  const added = newLetter(game);
  ctx.fillStyle = PALETTE.teal;
  ctx.font = `800 22px ${FONT}`;
  ctx.fillText(added ? `+1 NEW LETTER: ${added}` : 'START WITH THESE THREE LETTERS', 60, 222);
}

function drawSlots(ctx, game) {
  const rects = slotRects(game.slots.length);
  const shake = game.shakeT > 0 ? Math.sin(game.shakeT * 55) * 7 * (game.shakeT / 0.35) : 0;
  rects.forEach((rect, i) => {
    const tileId = game.slots[i];
    ctx.fillStyle = tileId === null ? PALETTE.panel : PALETTE.tile;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, rect.x + shake, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    ctx.stroke();
    if (tileId !== null) {
      ctx.fillStyle = PALETTE.tileText;
      ctx.font = `800 40px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(game.tiles[tileId].letter, rect.x + shake + rect.w / 2, rect.y + rect.h / 2 + 2);
      ctx.textAlign = 'left';
    }
  });
}

function drawTiles(ctx, game) {
  const rects = tileRects(game.tiles.length);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 20px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('ARRANGE ALL THE TILES — ONE LETTER MORE THAN LAST FLOOR', 60, 336);
  rects.forEach((rect, i) => {
    const tile = game.tiles[i];
    ctx.fillStyle = tile.used ? PALETTE.tileUsed : PALETTE.tile;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    if (!tile.used) {
      ctx.fillStyle = PALETTE.tileText;
      ctx.font = `800 40px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tile.letter, rect.x + rect.w / 2, rect.y + rect.h / 2 + 2);
      ctx.textAlign = 'left';
    }
  });
}

function drawButtons(ctx, game) {
  for (const button of buttonRects()) {
    const disabled = button.action === 'hint' && game.hints <= 0;
    ctx.fillStyle = disabled ? PALETTE.panel : PALETTE.panelEdge;
    roundRect(ctx, button.x, button.y, button.w, button.h, 12);
    ctx.fill();
    ctx.fillStyle = disabled ? PALETTE.muted : PALETTE.text;
    ctx.font = `800 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = button.action === 'hint' ? `HINT (${game.hints})` : button.label;
    ctx.fillText(label, button.x + button.w / 2, button.y + button.h / 2 + 1);
    ctx.textAlign = 'left';
  }
}

function drawFeedback(ctx, game) {
  const color = game.feedback.kind === 'good' ? PALETTE.good : game.feedback.kind === 'bad' ? PALETTE.bad : PALETTE.muted;
  ctx.fillStyle = color;
  ctx.font = `700 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(game.feedback.text, 460, 566);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 19px ${FONT}`;
  ctx.fillText('Type letters · Enter to climb · Backspace to undo · Click a tile to place it', 460, 606);
  ctx.textAlign = 'left';
}

function drawCelebrate(ctx, game) {
  for (let i = 0; i < 42; i += 1) {
    const px = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const py = (Math.sin(i * 78.233) * 12543.1234) % 1;
    const x = 60 + Math.abs(px) * 800;
    const y = 240 + Math.abs(py) * 400;
    ctx.fillStyle = i % 3 === 0 ? PALETTE.accent : i % 3 === 1 ? PALETTE.teal : PALETTE.good;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(20, 24, 43, 0.72)';
  roundRect(ctx, 230, 280, 460, 130, 18);
  ctx.fill();
  ctx.fillStyle = PALETTE.good;
  ctx.font = `800 52px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${game.lastWord}!  +${game.lastGain}`, 460, 322);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 24px ${FONT}`;
  ctx.fillText(game.floorIndex + 1 >= FLOORS ? 'THE SUMMIT IS YOURS!' : 'FLOOR CLEAR — ONE LETTER MORE', 460, 372);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, game, now) {
  ctx.fillStyle = PALETTE.accent;
  ctx.font = `800 92px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WORDSPIRE', FIELD.width / 2, 150);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 30px ${FONT}`;
  ctx.fillText('Climb a tower of words — one letter more, every floor.', FIELD.width / 2, 208);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 260, 260, 760, 220, 16);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 26px ${FONT}`;
  ctx.fillText('HOW TO PLAY', FIELD.width / 2, 292);
  ctx.font = `600 24px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('1 · Each floor adds ONE new letter to your rack.', FIELD.width / 2, 334);
  ctx.fillText('2 · Rearrange ALL the tiles into a longer word that fits the clue.', FIELD.width / 2, 368);
  ctx.fillText('3 · Beat the clock — 3 lives, 2 hints, 6 floors to the summit.', FIELD.width / 2, 402);
  ctx.fillStyle = PALETTE.teal;
  ctx.font = `700 23px ${FONT}`;
  ctx.fillText('Type letters · Enter to climb · Backspace to undo', FIELD.width / 2, 448);
  const pulse = 0.65 + 0.35 * Math.sin(now / 280);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.accent;
  ctx.font = `800 30px ${FONT}`;
  ctx.fillText('PRESS SPACE OR CLICK TO CLIMB', FIELD.width / 2, 540);
  ctx.globalAlpha = 1;
  if (game.best > 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 22px ${FONT}`;
    ctx.fillText(`BEST SCORE: ${game.best}`, FIELD.width / 2, 584);
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 18px ${FONT}`;
  ctx.fillText('An original word game · Built for make.fun', FIELD.width / 2, 660);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, game, won) {
  // The end screens share the field with the tower, so their text centres on the main area.
  const cx = 460;
  ctx.fillStyle = won ? PALETTE.good : PALETTE.bad;
  ctx.font = `800 ${won ? 88 : 68}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(won ? 'SUMMIT!' : 'THE TOWER STANDS', cx, 190);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 28px ${FONT}`;
  ctx.fillText(
    won ? 'You climbed all 6 floors — every letter found its word.' : `The climb ends on floor ${Math.min(game.floorIndex + 1, FLOORS)} of 6.`,
    cx,
    258,
  );
  ctx.fillStyle = PALETTE.accent;
  ctx.font = `800 64px ${FONT}`;
  ctx.fillText(`${game.score} POINTS`, cx, 350);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 24px ${FONT}`;
  const words = game.climbed.map((c) => c.word).join('  →  ');
  ctx.fillText(words || 'No floor cleared.', cx, 420);
  ctx.fillText(`BEST: ${game.best}`, cx, 462);
  const pulse = 0.65 + 0.35 * Math.sin(Date.now() / 280);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.accent;
  ctx.font = `800 28px ${FONT}`;
  ctx.fillText('PRESS R OR CLICK TO CLIMB AGAIN', cx, 540);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/** Draw the whole game into `ctx`, letterboxed to the canvas size, at time `now`. */
export function draw(ctx, game, now, width, height) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, PALETTE.backdropTop);
  gradient.addColorStop(1, PALETTE.backdrop);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  const scale = Math.min(width / FIELD.width, height / FIELD.height);
  const ox = (width - FIELD.width * scale) / 2;
  const oy = (height - FIELD.height * scale) / 2;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  if (game.phase === PHASE_TITLE) {
    drawTitle(ctx, game, now);
  } else if (game.phase === PHASE_WIN) {
    drawHeader(ctx, game);
    drawTower(ctx, game);
    drawEnd(ctx, game, true);
  } else if (game.phase === PHASE_OVER) {
    drawHeader(ctx, game);
    drawTower(ctx, game);
    drawEnd(ctx, game, false);
  } else {
    drawHeader(ctx, game);
    drawTimer(ctx, game);
    drawTower(ctx, game);
    drawClue(ctx, game);
    drawSlots(ctx, game);
    drawTiles(ctx, game);
    drawButtons(ctx, game);
    drawFeedback(ctx, game);
    if (game.phase === PHASE_CELEBRATE) drawCelebrate(ctx, game);
  }
  ctx.restore();
}
