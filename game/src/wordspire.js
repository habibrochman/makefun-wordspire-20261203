// WORDSPIRE's rules: climb a tower of words. Each floor shows a clue and a rack of letter
// tiles; the player arranges all the tiles into a word one letter longer than the last. A
// cleared floor pays points and opens the next one; the clock running out or a skip costs a
// life; three lives lost ends the climb. The summit is the sixth floor.

import {
  BEST_KEY,
  CELEBRATE_SECONDS,
  FLOOR_SECONDS,
  FLOORS,
  HINTS,
  LIVES,
  SCORE_FLOOR,
  SCORE_PER_SECOND,
  SCORE_PER_STREAK,
  WRONG_PENALTY_SECONDS,
} from './config.js';
import { floorLetters, pickChain } from './chains.js';
import { createRandom } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_CELEBRATE = 'celebrate';
export const PHASE_WIN = 'win';
export const PHASE_OVER = 'over';

/** A fresh game, on the title screen, for `seed`. */
export function createGame(seed) {
  const best = Number(localStorage.getItem(BEST_KEY) || 0) || 0;
  return {
    seed,
    rng: createRandom(seed),
    chain: pickChain(seed),
    floorIndex: 0,
    tiles: [],
    slots: [],
    lives: LIVES,
    hints: HINTS,
    score: 0,
    streak: 0,
    timeLeft: FLOOR_SECONDS,
    phase: PHASE_TITLE,
    celebrateT: 0,
    shakeT: 0,
    feedback: { text: 'Type the letters, press Enter to climb.', kind: 'info' },
    climbed: [],
    lastGain: 0,
    lastWord: '',
    hintUsedThisFloor: false,
    best,
  };
}

/** Lay out a floor: shuffle its letters into the rack, clear the answer slots, wind the clock. */
function setupFloor(game) {
  const floor = game.chain.floors[game.floorIndex];
  const letters = floorLetters(floor, game.rng);
  game.tiles = letters.map((letter, index) => ({ id: index, letter, used: false }));
  game.slots = floor.target.split('').map(() => null);
  game.timeLeft = FLOOR_SECONDS;
  game.hintUsedThisFloor = false;
  game.shakeT = 0;
}

/** Start a climb from the title screen (or restart after the end). */
export function startRun(game) {
  game.chain = pickChain(game.seed + Math.floor(game.rng() * 100000));
  game.floorIndex = 0;
  game.lives = LIVES;
  game.hints = HINTS;
  game.score = 0;
  game.streak = 0;
  game.climbed = [];
  game.lastGain = 0;
  game.lastWord = '';
  game.feedback = { text: 'Find the word the clue points at.', kind: 'info' };
  setupFloor(game);
  game.phase = PHASE_PLAY;
}

/** The floor the player is on. */
export function currentFloor(game) {
  return game.chain.floors[game.floorIndex];
}

/** Put the first unused tile showing `letter` into the first empty slot. */
export function placeLetter(game, letter) {
  if (game.phase !== PHASE_PLAY) return false;
  const slot = game.slots.indexOf(null);
  if (slot === -1) return false;
  const tile = game.tiles.find((t) => !t.used && t.letter === letter);
  if (!tile) return false;
  tile.used = true;
  game.slots[slot] = tile.id;
  return true;
}

/** Take the last placed letter back off the board. */
export function removeLast(game) {
  if (game.phase !== PHASE_PLAY) return false;
  for (let i = game.slots.length - 1; i >= 0; i -= 1) {
    if (game.slots[i] !== null) {
      game.tiles[game.slots[i]].used = false;
      game.slots[i] = null;
      return true;
    }
  }
  return false;
}

/** Take one placed tile back: the one in slot `index`. */
export function removeSlot(game, index) {
  if (game.phase !== PHASE_PLAY) return false;
  if (game.slots[index] === null) return false;
  game.tiles[game.slots[index]].used = false;
  game.slots[index] = null;
  return true;
}

/** Shuffle the tiles that are still on the rack. */
export function shuffleTiles(game) {
  if (game.phase !== PHASE_PLAY) return;
  const free = game.tiles.filter((t) => !t.used);
  const letters = free.map((t) => t.letter);
  for (let i = letters.length - 1; i > 0; i -= 1) {
    const j = Math.floor(game.rng() * (i + 1));
    const tmp = letters[i];
    letters[i] = letters[j];
    letters[j] = tmp;
  }
  free.forEach((tile, i) => { tile.letter = letters[i]; });
  game.feedback = { text: 'Tiles shuffled.', kind: 'info' };
}

/** Spend a hint: the right letter drops into the first empty slot. */
export function useHint(game) {
  if (game.phase !== PHASE_PLAY || game.hints <= 0) return;
  const floor = currentFloor(game);
  const slot = game.slots.findIndex((id, i) => id === null || game.tiles[id].letter !== floor.target[i]);
  if (slot === -1) return;
  if (game.slots[slot] !== null) {
    game.tiles[game.slots[slot]].used = false;
    game.slots[slot] = null;
  }
  const tile = game.tiles.find((t) => !t.used && t.letter === floor.target[slot]);
  if (!tile) return;
  tile.used = true;
  game.slots[slot] = tile.id;
  game.hints -= 1;
  game.hintUsedThisFloor = true;
  game.feedback = { text: `Hint: “${floor.target[slot]}” falls into place.`, kind: 'info' };
}

/** Give up on this floor: lose a life, see the answer, move on (or end the climb). */
export function skipFloor(game) {
  if (game.phase !== PHASE_PLAY) return;
  const floor = currentFloor(game);
  game.lives -= 1;
  game.streak = 0;
  game.climbed.push({ word: floor.target, skipped: true });
  game.lastWord = floor.target;
  game.feedback = { text: `Skipped — the word was ${floor.target}.`, kind: 'bad' };
  if (game.lives <= 0) {
    endRun(game, false);
    return;
  }
  advanceFloor(game);
}

/** Send the filled-in word up for judging. */
export function submitAnswer(game) {
  if (game.phase !== PHASE_PLAY) return;
  if (game.slots.includes(null)) {
    game.feedback = { text: 'Fill every slot first.', kind: 'info' };
    return;
  }
  const floor = currentFloor(game);
  const word = game.slots.map((id) => game.tiles[id].letter).join('');
  if (!floor.answers.includes(word)) {
    game.timeLeft = Math.max(0, game.timeLeft - WRONG_PENALTY_SECONDS);
    game.shakeT = 0.35;
    game.feedback = { text: `“${word}” is not a tower word — try again (−${WRONG_PENALTY_SECONDS}s).`, kind: 'bad' };
    return;
  }
  const clean = !game.hintUsedThisFloor;
  game.streak = clean ? game.streak + 1 : 0;
  const gain = SCORE_FLOOR * (game.floorIndex + 1)
    + Math.ceil(game.timeLeft) * SCORE_PER_SECOND
    + SCORE_PER_STREAK * game.streak;
  game.score += gain;
  game.lastGain = gain;
  game.lastWord = word;
  game.climbed.push({ word, skipped: false });
  game.feedback = { text: `${word}! +${gain} points.`, kind: 'good' };
  game.phase = PHASE_CELEBRATE;
  game.celebrateT = CELEBRATE_SECONDS;
}

/** Open the next floor, or the summit when the tower is climbed. */
function advanceFloor(game) {
  game.floorIndex += 1;
  if (game.floorIndex >= FLOORS) {
    endRun(game, true);
    return;
  }
  setupFloor(game);
  game.phase = PHASE_PLAY;
  game.feedback = { text: 'One letter more — find the new word.', kind: 'info' };
}

/** Close a run: record the best score and show the end screen. */
function endRun(game, won) {
  if (game.score > game.best) {
    game.best = game.score;
    localStorage.setItem(BEST_KEY, String(game.best));
  }
  game.phase = won ? PHASE_WIN : PHASE_OVER;
}

/** One fixed step of the clock and the celebration. */
export function step(game, dt) {
  if (game.shakeT > 0) game.shakeT = Math.max(0, game.shakeT - dt);
  if (game.phase === PHASE_CELEBRATE) {
    game.celebrateT -= dt;
    if (game.celebrateT <= 0) advanceFloor(game);
    return;
  }
  if (game.phase !== PHASE_PLAY) return;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.lives -= 1;
    game.streak = 0;
    if (game.lives <= 0) {
      game.feedback = { text: 'Out of time — and out of lives.', kind: 'bad' };
      endRun(game, false);
      return;
    }
    game.feedback = { text: 'Out of time! A life is lost — the floor resets.', kind: 'bad' };
    setupFloor(game);
  }
}
