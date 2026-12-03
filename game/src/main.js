// Boot and the fixed-step loop. With ?shot=start|play|feedback|end&seed=N the page stages one
// screenshot scene instead of starting on the title screen.

import { STEP } from './config.js';
import { createGame, step } from './wordspire.js';
import { createInput } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1) || 1;

const game = shot ? stageShot(shot, seed) : createGame(seed);
createInput(canvas, game);

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

let lastStatus = '';
function announce() {
  const text = game.phase === 'title'
    ? 'Wordspire. Press Space or click to climb a tower of words.'
    : `Floor ${Math.min(game.floorIndex + 1, 6)} of 6. Score ${game.score}. Lives ${game.lives}. ${game.feedback.text}`;
  if (text !== lastStatus) {
    lastStatus = text;
    status.textContent = text;
  }
}

if (shot) {
  draw(ctx, game, performance.now(), canvas.width, canvas.height);
  announce();
} else {
  let last = performance.now();
  let lag = 0;
  function frame(now) {
    lag += Math.min(0.25, (now - last) / 1000);
    last = now;
    while (lag >= STEP) {
      step(game, STEP);
      lag -= STEP;
    }
    draw(ctx, game, now, canvas.width, canvas.height);
    announce();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
