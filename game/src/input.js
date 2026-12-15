// Mouse and keyboard for Twinlight Atelier. Clicks land either on a button
// the renderer just painted or on one of the two pictures; the keyboard
// drives a reticle for players who would rather hunt without a mouse.

import { LEVELS } from './levels.js';
import { guess, startLevel, useHint } from './game.js';
import { VIEW, panelOrigin } from './render.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

function panelAt(point) {
  for (const panel of [0, 1]) {
    const origin = panelOrigin(panel);
    const px = point.x - origin.x;
    const py = point.y - origin.y;
    if (px >= 0 && px < 600 && py >= 0 && py < 560) return { panel, px, py };
  }
  return { panel: -1, px: 0, py: 0 };
}

export function pressButton(state, id) {
  state.sound.wake();
  if (id.startsWith('level-')) {
    const index = Number(id.slice(6));
    if (index <= state.unlocked || state.screen === 'playing') startLevel(state, index);
    return;
  }
  switch (id) {
    case 'hint': useHint(state); break;
    case 'lens': state.lens = !state.lens; state.sound.click(); break;
    case 'pause':
      if (state.screen === 'playing') state.screen = 'paused';
      else if (state.screen === 'paused') state.screen = 'playing';
      state.sound.click();
      break;
    case 'resume': state.screen = 'playing'; state.sound.click(); break;
    case 'sound': state.sound.enabled = !state.sound.enabled; state.sound.click(); break;
    case 'replay': startLevel(state, state.levelIndex); break;
    case 'next': startLevel(state, Math.min(LEVELS.length - 1, state.levelIndex + 1)); break;
    case 'title': state.screen = 'title'; state.sound.click(); break;
    default: break;
  }
}

export function bindInput(state, canvas) {
  canvas.addEventListener('pointermove', (event) => {
    const point = canvasPoint(canvas, event);
    const hit = panelAt(point);
    state.mouse = { x: point.x, y: point.y, panel: hit.panel, px: hit.px, py: hit.py };
  });
  canvas.addEventListener('pointerdown', (event) => {
    state.sound.wake();
    const point = canvasPoint(canvas, event);
    const button = [...state.buttons].reverse().find(
      (b) => point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h,
    );
    if (button) {
      pressButton(state, button.id);
      return;
    }
    const hit = panelAt(point);
    if (hit.panel >= 0) guess(state, hit.panel, hit.px, hit.py);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    state.sound.wake();
    if (state.screen === 'title') {
      if (key === 'enter') startLevel(state, Math.min(state.unlocked, LEVELS.length - 1));
      return;
    }
    if (key === 'p' || key === 'escape') {
      if (state.screen === 'playing') state.screen = 'paused';
      else if (state.screen === 'paused') state.screen = 'playing';
      return;
    }
    if (state.screen !== 'playing') {
      if (key === 'enter' && state.screen === 'complete') pressButton(state, 'next');
      if (key === 'r') startLevel(state, state.levelIndex);
      return;
    }
    const step = event.shiftKey ? 42 : 16;
    const reticle = state.reticle;
    if (key.startsWith('arrow')) {
      reticle.active = true;
      if (key === 'arrowleft') reticle.x = Math.max(8, reticle.x - step);
      if (key === 'arrowright') reticle.x = Math.min(592, reticle.x + step);
      if (key === 'arrowup') reticle.y = Math.max(8, reticle.y - step);
      if (key === 'arrowdown') reticle.y = Math.min(552, reticle.y + step);
    } else if (key === 'tab') {
      event.preventDefault();
      reticle.active = true;
      reticle.panel = reticle.panel === 0 ? 1 : 0;
    } else if (key === 'enter' || key === ' ') {
      reticle.active = true;
      guess(state, reticle.panel, reticle.x, reticle.y);
    } else if (key === 'h') useHint(state);
    else if (key === 'm') state.lens = !state.lens;
    else if (key === 'r') startLevel(state, state.levelIndex);
    else if (key === 's') state.sound.enabled = !state.sound.enabled;
  });
}
