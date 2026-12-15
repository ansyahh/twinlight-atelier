// Game state and rules for Twinlight Atelier: starting a scene, judging a
// guess, spending a hint, keeping score and streaks, and deciding when a
// scene is cleared or the clock has won. Rendering lives in render.js and
// raw mouse/keyboard events in input.js; this file only knows the rules.

import { LEVELS, alteredSet } from './levels.js';
import { renderPanelPair } from './scenes.js';
import { SoundBank } from './audio.js';

export function createGame() {
  return {
    screen: 'title', // title | playing | paused | complete | timeup
    levelIndex: 0,
    level: LEVELS[0],
    panels: null,
    found: new Set(),
    foundAt: new Map(),
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsLeft: 0,
    hintsUsed: 0,
    timeLeft: 0,
    elapsed: 0,
    now: 0,
    frozen: false, // screenshot poses hold time still
    hintRing: null, // { diff, until }
    toast: null, // { text, until }
    floaters: [], // { x, y, panel, text, born, colour }
    bursts: [], // { x, y, panel, born, seed }
    wrongMarks: [], // { x, y, panel, born }
    lens: false,
    mouse: { x: -999, y: -999, panel: -1, px: 0, py: 0 },
    reticle: { active: false, panel: 1, x: 300, y: 280 },
    buttons: [],
    unlocked: 0,
    best: {}, // levelId -> { score, stars }
    stars: 0,
    timeBonus: 0,
    sound: new SoundBank(),
    lastTickSecond: -1,
  };
}

export function remaining(state) {
  return state.level.diffs.length - state.found.size;
}

export function startLevel(state, index) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.level = LEVELS[state.levelIndex];
  state.panels = renderPanelPair(state.level, alteredSet(state.level));
  state.found = new Set();
  state.foundAt = new Map();
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.mistakes = 0;
  state.hintsLeft = state.level.hints;
  state.hintsUsed = 0;
  state.timeLeft = state.level.seconds;
  state.elapsed = 0;
  state.hintRing = null;
  state.toast = null;
  state.floaters = [];
  state.bursts = [];
  state.wrongMarks = [];
  state.reticle = { active: false, panel: 1, x: 300, y: 280 };
  state.lastTickSecond = -1;
  state.screen = 'playing';
}

function showToast(state, text, seconds = 2.6) {
  state.toast = { text, until: state.now + seconds };
}

// Judges a guess at panel coordinates (x, y) on picture `panel` (0 original,
// 1 twin). Either picture counts: spotting the odd one out is the skill.
export function guess(state, panel, x, y) {
  if (state.screen !== 'playing') return;
  const hit = state.level.diffs.find(
    (diff) => !state.found.has(diff.id) && Math.hypot(diff.x - x, diff.y - y) <= diff.r,
  );
  if (hit) {
    state.found.add(hit.id);
    state.foundAt.set(hit.id, state.now);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const points = 100 + (state.streak - 1) * 20;
    state.score += points;
    state.floaters.push({ x: hit.x, y: hit.y - 34, panel, text: `+${points}`, born: state.now, colour: '#ffe9a8' });
    state.bursts.push({ x: hit.x, y: hit.y, panel, born: state.now, seed: state.found.size * 37 + 11 });
    if (state.hintRing && state.hintRing.diff.id === hit.id) state.hintRing = null;
    state.sound.found(state.streak - 1);
    const left = remaining(state);
    showToast(state, left > 0
      ? `Found: ${hit.label} — ${left} still hiding`
      : `Found: ${hit.label} — that was the last one!`);
    if (left === 0) completeLevel(state);
    return;
  }
  // Clicking an already-found difference is free; anywhere else costs time.
  const already = state.level.diffs.some(
    (diff) => state.found.has(diff.id) && Math.hypot(diff.x - x, diff.y - y) <= diff.r,
  );
  if (already) return;
  state.mistakes += 1;
  state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrongMarks.push({ x, y, panel, born: state.now });
  state.floaters.push({ x, y: y - 26, panel, text: '-5s', born: state.now, colour: '#ff9d9d' });
  state.sound.wrong();
  showToast(state, 'Not a difference — five seconds gone', 1.8);
  if (state.timeLeft <= 0) timeUp(state);
}

export function useHint(state) {
  if (state.screen !== 'playing') return;
  if (state.hintsLeft <= 0) {
    showToast(state, 'No hints left in this scene', 1.8);
    return;
  }
  const hiding = state.level.diffs.filter((diff) => !state.found.has(diff.id));
  if (!hiding.length) return;
  const diff = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 30);
  state.hintRing = { diff, until: state.now + 3.2 };
  state.sound.hint();
  showToast(state, `Hint: something near “${diff.label}” is not as it was`, 3.2);
}

function completeLevel(state) {
  state.timeBonus = Math.round(state.timeLeft) * 5;
  state.score += state.timeBonus;
  state.stars = state.mistakes <= 1 && state.hintsUsed === 0 ? 3 : state.mistakes <= 3 ? 2 : 1;
  const previous = state.best[state.level.id];
  if (!previous || state.score > previous.score) {
    state.best[state.level.id] = { score: state.score, stars: state.stars };
  }
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length - 1, state.levelIndex + 1));
  state.screen = 'complete';
  state.sound.complete();
}

function timeUp(state) {
  state.screen = 'timeup';
  state.sound.timeUp();
}

// Advances timers and animation clocks. Called once per frame with the
// seconds since the last frame; screenshot poses pass frozen time instead.
export function tick(state, dt) {
  if (state.frozen) return;
  state.now += dt;
  if (state.screen !== 'playing') return;
  state.elapsed += dt;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  const whole = Math.ceil(state.timeLeft);
  if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
    state.lastTickSecond = whole;
    state.sound.tick();
  }
  if (state.timeLeft <= 0) timeUp(state);
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
