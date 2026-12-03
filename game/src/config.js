// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds on the clock for each floor of the tower. */
export const FLOOR_SECONDS = 40;

/** Lives lost when the clock runs out or the player skips a floor. */
export const LIVES = 3;

/** Hints per run: each one drops the right letter into the first empty slot. */
export const HINTS = 2;

/** Seconds taken off the clock for a wrong word. */
export const WRONG_PENALTY_SECONDS = 3;

/** Seconds the "floor clear" celebration holds before the next floor opens. */
export const CELEBRATE_SECONDS = 1.6;

/** Scoring: a cleared floor pays 100 per floor number, plus 5 per second left on the clock, plus
 *  50 per floor of the current clean streak (floors cleared with no hint and no skip). */
export const SCORE_FLOOR = 100;
export const SCORE_PER_SECOND = 5;
export const SCORE_PER_STREAK = 50;

/** Floors in one climb: words grow from 3 letters to 8. */
export const FLOORS = 6;

export const PALETTE = {
  backdrop: '#14182b',
  backdropTop: '#1c2340',
  panel: '#232a45',
  panelEdge: '#39415f',
  tower: '#2b3352',
  towerBrick: '#3a4470',
  towerDone: '#f2c94c',
  tile: '#f5eeda',
  tileUsed: '#4a5170',
  tileText: '#23263a',
  text: '#eef1f5',
  muted: '#9aa3b8',
  accent: '#f2c94c',
  teal: '#4fc3f7',
  good: '#7ee081',
  bad: '#e5534b',
  timer: '#7ee081',
  timerLow: '#e5534b',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordspire.best';
