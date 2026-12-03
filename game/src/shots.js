// The screenshot scenes behind ?shot=start|play|feedback|end. Each one plays the real rules
// forward from a fresh climb, steered by an autopilot that types the clue's word, so the frame
// is what a real climb looks like and the same seed always gives the same frame.

import { STEP } from './config.js';
import {
  PHASE_CELEBRATE,
  PHASE_PLAY,
  PHASE_WIN,
  createGame,
  currentFloor,
  placeLetter,
  startRun,
  step,
  submitAnswer,
} from './wordspire.js';

/** Step the clock `seconds` forward with no input: celebrations finish, floors open. */
function stepTime(game, seconds) {
  const limit = Math.ceil(seconds / STEP);
  for (let i = 0; i < limit; i += 1) step(game, STEP);
}

/** Type the current floor's word, in order, and submit it. */
function typeWord(game) {
  const target = currentFloor(game).target;
  for (const letter of target) placeLetter(game, letter);
  submitAnswer(game);
}

/** Let the autopilot play until the climb ends (or `maxSeconds` pass). */
function autoPlay(game, maxSeconds) {
  const limit = Math.ceil(maxSeconds / STEP);
  for (let i = 0; i < limit; i += 1) {
    if (game.phase === PHASE_WIN) return;
    if (game.phase === PHASE_PLAY) {
      if (game.slots.includes(null)) {
        const target = currentFloor(game).target;
        const placed = game.slots.filter((s) => s !== null).length;
        placeLetter(game, target[placed]);
      } else {
        submitAnswer(game);
      }
    }
    step(game, STEP);
  }
}

/**
 * Set up the named scene (start, play, feedback or end) from `seed` and return the staged game.
 * start: the title screen. play: floor 3, two letters placed, the clock running. feedback: the
 * moment a floor clears, the gain on screen. end: the summit, the climb won.
 */
export function stageShot(name, seed) {
  const game = createGame(seed);
  if (name === 'play') {
    startRun(game);
    typeWord(game);
    stepTime(game, 1.7);
    typeWord(game);
    stepTime(game, 1.7);
    const target = currentFloor(game).target;
    placeLetter(game, target[0]);
    placeLetter(game, target[1]);
    stepTime(game, 5);
    return game;
  }
  if (name === 'feedback') {
    startRun(game);
    typeWord(game);
    stepTime(game, 1.7);
    typeWord(game);
    stepTime(game, 1.7);
    typeWord(game);
    stepTime(game, 0.4);
    return game;
  }
  if (name === 'end') {
    startRun(game);
    autoPlay(game, 400);
    return game;
  }
  return game;
}

export { PHASE_WIN, PHASE_PLAY, PHASE_CELEBRATE };
