export const FIELD = { width: 1280, height: 720 };
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const COLOR = {
  backdrop: '#14161c',
  panel: '#20242f',
  edge: '#333a49',
  tile: '#f2e7c9',
  ink: '#1c1e24',
  you: '#35c4b5',
  rex: '#f2994a',
  steal: '#ff5d5d',
  gold: '#f2c94c',
  text: '#eef1f5',
  muted: '#8b93a3',
};
export const ROUND_SECONDS = 90;
export const STEP_SECONDS = 0.05;
export const MIN_LENGTH = 3;
export const RACK_SIZE = 7;
export const LENGTH_BONUS = { 5: 3, 6: 6, 7: 12 };
export const LETTER_VALUES = Object.fromEntries([
  [1, 'eai onrtlsu'.replace(' ', '')],
  [2, 'dg'], [3, 'bcmp'], [4, 'fhvwy'], [5, 'k'], [8, 'jx'], [10, 'qz'],
].flatMap(([points, letters]) => [...letters].map(letter => [letter, points])));
export const RIVAL = { minDelay: 4.5, maxDelay: 7, lateSeconds: 30, earlyMin: 4, earlyMax: 5, lateMin: 6 };
export const FEED_LIMIT = 5;
export const BANNER_SECONDS = 1.6;
export const ERROR_SECONDS = 2;
export const SHAKE_SECONDS = 0.32;
export const CLOCK_WARNING = 10;
export const GRADE_MARGIN = { S: 30, A: 15 };
export const SHOT_SECONDS_LEFT = 37;
export const SHOT_PLAY_INTERVAL = 6;
export const SHOT_BOARD_WORDS = 3;
export const TILE = { x: 340, y: 235, width: 76, height: 91, gap: 11 };
export const BUTTON = {
  start: { x: 64, y: 528, width: 474, height: 64 },
  again: { x: 474, y: 634, width: 332, height: 52 },
  clear: { x: 340, y: 449, width: 130, height: 44 },
  back: { x: 482, y: 449, width: 151, height: 44 },
  play: { x: 645, y: 449, width: 293, height: 44 },
};
