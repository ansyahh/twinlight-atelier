// Twinlight Atelier — boot, the frame loop, and the posed scenes used for
// the entry screenshots (?shot=cover|harbor|market|complete). A pose plays
// the real game into a mid-hunt moment — finds marked, clock part-drained,
// hint ring showing — then freezes time so the render is exact.

import { createGame, guess, startLevel, tick } from './game.js';
import { draw } from './render.js';
import { bindInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createGame();
bindInput(state, canvas);

function findById(id, panel = 1) {
  const diff = state.level.diffs.find((d) => d.id === id);
  if (diff) guess(state, panel, diff.x, diff.y);
}

function pose(name) {
  state.sound.enabled = false;
  state.unlocked = 2;
  if (name === 'cover') {
    // The Clockmaker's Desk mid-hunt: four found and ringed in both
    // pictures, five still hiding, a hint glowing on the calendar.
    startLevel(state, 1);
    state.now = 40;
    findById('clock-hands');
    findById('jar-marbles', 0);
    findById('lamp-shade');
    findById('plant-flower', 0);
    state.timeLeft = 96;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    const calendar = state.level.diffs.find((d) => d.id === 'calendar-day');
    state.hintRing = { diff: calendar, until: state.now + 60 };
    state.toast = { text: 'Found: the plant flower — 5 still hiding', until: state.now + 60 };
    state.foundAt.forEach((_, id) => state.foundAt.set(id, state.now - 4));
    state.bursts = [];
    state.floaters = [];
  } else if (name === 'harbor') {
    startLevel(state, 0);
    state.now = 40;
    findById('lighthouse-stripe');
    findById('sail-emblem', 0);
    findById('cat-tail');
    state.timeLeft = 88;
    state.toast = { text: "Found: the cat's tail — 5 still hiding", until: state.now + 60 };
    state.foundAt.forEach((_, id) => state.foundAt.set(id, state.now - 4));
    state.bursts = [];
    state.floaters = [];
  } else if (name === 'market') {
    // Rain, pressure, and the magnifier up over the fruit stall.
    startLevel(state, 2);
    state.now = 40;
    findById('lantern-colour');
    findById('sign-glyph', 0);
    findById('umbrella-dots');
    findById('cat-bell', 0);
    findById('arrow-sign');
    state.timeLeft = 74;
    state.lens = true;
    state.mouse = { x: 656 + 150, y: 118 + 348, panel: 1, px: 150, py: 348 };
    state.toast = { text: 'Found: the little arrow sign — 6 still hiding', until: state.now + 60 };
    state.foundAt.forEach((_, id) => state.foundAt.set(id, state.now - 4));
    state.bursts = [];
    state.floaters = [];
  } else if (name === 'complete') {
    startLevel(state, 1);
    state.now = 40;
    for (const diff of [...state.level.diffs]) findById(diff.id);
    state.timeLeft = 63;
    state.timeBonus = 315;
    state.score = 1935;
    state.stars = 3;
    state.bestStreak = 9;
    state.mistakes = 1;
    state.hintsUsed = 0;
    state.foundAt.forEach((_, id) => state.foundAt.set(id, state.now - 4));
    state.bursts = [];
    state.floaters = [];
    state.toast = null;
  } else {
    return;
  }
  state.frozen = true;
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) pose(shot);

let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.1, (nowMs - last) / 1000);
  last = nowMs;
  tick(state, dt);
  // Prune finished effects so long hunts stay light.
  state.floaters = state.floaters.filter((f) => state.now - f.born < 1.3);
  state.bursts = state.bursts.filter((b) => state.now - b.born < 0.8);
  state.wrongMarks = state.wrongMarks.filter((m) => state.now - m.born < 0.95);
  draw(state, ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
