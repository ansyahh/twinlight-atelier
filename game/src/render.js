// Everything the player sees: the gilded frame, both pictures, the counter
// of differences still hiding, the draining clock, found markers, hint
// rings, the magnifier lens and the title / pause / complete overlays.
// Buttons are registered into state.buttons as they are drawn, so input.js
// can hit-test exactly what was painted.

import { LEVELS, PANEL_H, PANEL_W } from './levels.js';
import { formatClock, remaining } from './game.js';
import { renderPanelPair } from './scenes.js';
import { circ, ell, rr, seg, star, text } from './paint-common.js';

export const VIEW = { w: 1280, h: 800, panelY: 118, leftX: 24, rightX: 656 };
const GOLD = '#f2c14e';
const CREAM = '#f6ead2';
const INK = '#241b3d';

export function panelOrigin(panel) {
  return { x: panel === 0 ? VIEW.leftX : VIEW.rightX, y: VIEW.panelY };
}

function backdrop(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#2a1f47');
  grad.addColorStop(0.55, '#1d1633');
  grad.addColorStop(1, '#150f28');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.strokeStyle = 'rgba(242,193,78,0.35)';
  ctx.lineWidth = 2;
  rr(ctx, 10, 10, VIEW.w - 20, VIEW.h - 20, 16);
  ctx.stroke();
}

function button(state, ctx, id, x, y, w, h, label, opts = {}) {
  const { fill = '#3a2a5e', colour = CREAM, font = 'bold 16px Georgia, serif', disabled = false } = opts;
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = disabled ? '#2c2347' : fill;
  ctx.fill();
  ctx.strokeStyle = disabled ? 'rgba(246,234,210,0.18)' : 'rgba(242,193,78,0.75)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, font, disabled ? 'rgba(246,234,210,0.4)' : colour);
  if (!disabled) state.buttons.push({ id, x, y, w, h });
}

function drawHeader(state, ctx) {
  text(ctx, '✦ TWINLIGHT ATELIER', 28, 40, 'bold 27px Georgia, serif', GOLD, 'left');
  text(ctx, state.level.name, 640, 34, 'bold 27px Georgia, serif', CREAM);
  text(ctx, state.level.sub, 640, 60, 'italic 15px Georgia, serif', 'rgba(246,234,210,0.72)');
  // The counter the whole game hangs on: found, total, and still hiding.
  const left = remaining(state);
  rr(ctx, 912, 16, 344, 50, 25);
  ctx.fillStyle = left > 0 ? '#7a2e44' : '#2e6f4e';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  text(ctx, `FOUND ${state.found.size} OF ${state.level.diffs.length}  ·  ${left} REMAIN`,
    1084, 42, 'bold 24px Georgia, serif', '#fff6e0');
  // Clock bar: drains left to right, reddens and pulses under twenty seconds.
  const frac = Math.max(0, state.timeLeft / state.level.seconds);
  rr(ctx, 24, 80, 500, 17, 8);
  ctx.fillStyle = 'rgba(246,234,210,0.14)';
  ctx.fill();
  const urgent = state.timeLeft <= 20 && state.screen === 'playing';
  const pulse = urgent ? 0.72 + 0.28 * Math.sin(state.now * 9) : 1;
  ctx.save();
  ctx.globalAlpha = pulse;
  rr(ctx, 24, 80, Math.max(17, 500 * frac), 17, 8);
  ctx.fillStyle = urgent ? '#e84f4f' : frac < 0.35 ? '#f28c3c' : '#5eb1b8';
  ctx.fill();
  ctx.restore();
  text(ctx, `⏱ ${formatClock(state.timeLeft)}`, 540, 89, 'bold 21px Georgia, serif',
    urgent ? '#ff9d9d' : CREAM, 'left');
  text(ctx, `SCORE ${state.score.toLocaleString('en-US')}`, 634, 89, 'bold 19px Georgia, serif', GOLD, 'left');
  if (state.streak >= 2) {
    text(ctx, `🔥 STREAK ×${state.streak}`, 776, 89, 'bold 17px Georgia, serif', '#ffb37a', 'left');
  }
  button(state, ctx, 'hint', 912, 74, 104, 34, `💡 Hint ×${state.hintsLeft}`, { fill: '#6b4a1e' });
  button(state, ctx, 'lens', 1024, 74, 76, 34, state.lens ? '🔍 On' : '🔍 Lens');
  button(state, ctx, 'pause', 1108, 74, 68, 34, '❚❚');
  button(state, ctx, 'sound', 1184, 74, 72, 34, state.sound.enabled ? '♪ On' : '♪ Off');
}

function drawMarker(ctx, x, y, age) {
  const pop = age < 0.35 ? 0.55 + (age / 0.35) * 0.6 : 1.15 - Math.min(0.15, (age - 0.35) * 0.4);
  const r = 30 * pop;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 7;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#2e9e63';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.restore();
  circ(ctx, x + r * 0.74, y - r * 0.74, 11, '#2e9e63');
  ctx.strokeStyle = '#fff6e0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + r * 0.74 - 5, y - r * 0.74);
  ctx.lineTo(x + r * 0.74 - 1.4, y - r * 0.74 + 4.4);
  ctx.lineTo(x + r * 0.74 + 5.4, y - r * 0.74 - 4.6);
  ctx.stroke();
}

function drawPanel(state, ctx, panel) {
  const { x, y } = panelOrigin(panel);
  const image = panel === 0 ? state.panels.original : state.panels.twin;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  rr(ctx, x - 5, y - 5, PANEL_W + 10, PANEL_H + 10, 14);
  ctx.fillStyle = '#0f0b20';
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, x, y, PANEL_W, PANEL_H, 10);
  ctx.clip();
  ctx.drawImage(image, x, y);
  // Found markers ring the same spot in both pictures.
  for (const diff of state.level.diffs) {
    if (!state.found.has(diff.id)) continue;
    drawMarker(ctx, x + diff.x, y + diff.y, state.now - (state.foundAt.get(diff.id) ?? state.now));
  }
  // Spark bursts where a find just landed.
  for (const burst of state.bursts) {
    if (burst.panel !== panel) continue;
    const age = state.now - burst.born;
    if (age > 0.75) continue;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + burst.seed;
      const dist = 14 + age * 74;
      const px = x + burst.x + Math.cos(a) * dist;
      const py = y + burst.y + Math.sin(a) * dist - age * 18;
      ctx.globalAlpha = 1 - age / 0.75;
      star(ctx, px, py, 5.5 - age * 4, i % 2 ? GOLD : '#ffe9a8', 4);
    }
    ctx.globalAlpha = 1;
  }
  // Wrong guesses leave a fading red cross.
  for (const mark of state.wrongMarks) {
    if (mark.panel !== panel) continue;
    const age = state.now - mark.born;
    if (age > 0.9) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / 0.9;
    seg(ctx, x + mark.x - 15, y + mark.y - 15, x + mark.x + 15, y + mark.y + 15, '#e84f4f', 6);
    seg(ctx, x + mark.x + 15, y + mark.y - 15, x + mark.x - 15, y + mark.y + 15, '#e84f4f', 6);
    ctx.restore();
  }
  // The hint ring pulses around one hiding difference in the twin.
  if (state.hintRing && panel === 1 && state.now < state.hintRing.until) {
    const diff = state.hintRing.diff;
    const r = 50 + Math.sin(state.now * 6) * 7;
    ctx.save();
    ctx.setLineDash([11, 8]);
    ctx.lineDashOffset = -state.now * 34;
    ctx.beginPath();
    ctx.arc(x + diff.x, y + diff.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.restore();
    rr(ctx, x + diff.x - 34, y + diff.y - r - 30, 68, 24, 12);
    ctx.fillStyle = '#ffd23e';
    ctx.fill();
    text(ctx, '💡 HINT', x + diff.x, y + diff.y - r - 17, 'bold 14px Georgia, serif', INK);
  }
  // Keyboard reticle.
  if (state.reticle.active && state.reticle.panel === panel && state.screen === 'playing') {
    const rx = x + state.reticle.x;
    const ry = y + state.reticle.y;
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(rx, ry, 24, 0, Math.PI * 2); ctx.stroke();
    seg(ctx, rx - 34, ry, rx - 12, ry, '#ffe9a8', 3);
    seg(ctx, rx + 12, ry, rx + 34, ry, '#ffe9a8', 3);
    seg(ctx, rx, ry - 34, rx, ry - 12, '#ffe9a8', 3);
    seg(ctx, rx, ry + 12, rx, ry + 34, '#ffe9a8', 3);
    circ(ctx, rx, ry, 3.4, '#ffe9a8');
  }
  ctx.restore();
  // Gilded frame and the ORIGINAL / TWIN chip.
  rr(ctx, x - 5, y - 5, PANEL_W + 10, PANEL_H + 10, 14);
  ctx.strokeStyle = 'rgba(242,193,78,0.8)';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  const chip = panel === 0 ? 'ORIGINAL' : 'THE TWIN — SPOT WHAT CHANGED';
  ctx.font = 'bold 15px Georgia, serif';
  const chipW = ctx.measureText(chip).width + 30;
  rr(ctx, x + 14, y + 12, chipW, 30, 15);
  ctx.fillStyle = 'rgba(20,14,38,0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,193,78,0.7)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(ctx, chip, x + 14 + chipW / 2, y + 28, 'bold 15px Georgia, serif', panel === 0 ? CREAM : GOLD);
}

function drawLens(state, ctx) {
  if (!state.lens || state.screen !== 'playing' || state.mouse.panel < 0) return;
  const panel = state.mouse.panel;
  const { x, y } = panelOrigin(panel);
  const image = panel === 0 ? state.panels.original : state.panels.twin;
  const mx = state.mouse.x;
  const my = state.mouse.y;
  const R = 96;
  const src = R; // 2x zoom: R source pixels across a 2R lens
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(mx, my, R, 0, Math.PI * 2);
  ctx.fillStyle = '#000';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, R - 4, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(image,
    state.mouse.px - src / 2, state.mouse.py - src / 2, src, src,
    mx - R, my - R, R * 2, R * 2);
  for (const diff of state.level.diffs) {
    if (!state.found.has(diff.id)) continue;
    drawMarker(ctx, mx + (diff.x - state.mouse.px) * 2, my + (diff.y - state.mouse.py) * 2, 9);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(mx, my, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9a24e';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mx, my, R - 7, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,246,224,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  seg(ctx, mx + R * 0.68, my + R * 0.68, mx + R * 1.18, my + R * 1.18, '#8a5a44', 17);
  text(ctx, '2×', mx, my - R + 20, 'bold 17px Georgia, serif', '#fff6e0');
  void x; void y;
}

function drawFooter(state, ctx) {
  text(ctx, 'Click either picture where something changed · wrong guesses cost 5 seconds',
    28, 706, '16px Georgia, serif', 'rgba(246,234,210,0.88)', 'left');
  text(ctx, 'Keys: arrows + Enter mark · Tab switch picture · H hint · M magnifier · P pause · R restart',
    28, 732, '15px Georgia, serif', 'rgba(246,234,210,0.62)', 'left');
  // One dot per difference, gold once found.
  const total = state.level.diffs.length;
  const startX = 640 - ((total - 1) * 30) / 2;
  state.level.diffs.forEach((diff, i) => {
    const found = state.found.has(diff.id);
    circ(ctx, startX + i * 30, 762, 10, found ? GOLD : 'rgba(246,234,210,0.16)');
    if (found) text(ctx, '✓', startX + i * 30, 763, 'bold 13px Georgia, serif', INK);
  });
  LEVELS.forEach((level, i) => {
    button(state, ctx, `level-${i}`, 912 + i * 116, 712, 108, 38,
      `${i + 1}. ${['Harbor', 'Desk', 'Market'][i]}`,
      { disabled: i > state.unlocked && state.screen !== 'playing', fill: i === state.levelIndex ? '#7a2e44' : '#3a2a5e' });
  });
  // Floating score text and the toast line.
  for (const floater of state.floaters) {
    const age = state.now - floater.born;
    if (age > 1.25) continue;
    const origin = panelOrigin(floater.panel);
    ctx.save();
    ctx.globalAlpha = 1 - age / 1.25;
    text(ctx, floater.text, origin.x + floater.x, origin.y + floater.y - age * 44,
      'bold 27px Georgia, serif', floater.colour);
    ctx.restore();
  }
  if (state.toast && state.now < state.toast.until) {
    ctx.font = 'bold 19px Georgia, serif';
    const w = ctx.measureText(state.toast.text).width + 44;
    rr(ctx, 640 - w / 2, 646, w, 38, 19);
    ctx.fillStyle = 'rgba(20,14,38,0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242,193,78,0.8)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    text(ctx, state.toast.text, 640, 666, 'bold 19px Georgia, serif', '#fff6e0');
  }
  if (state.timeLeft <= 20 && state.screen === 'playing') {
    ctx.save();
    ctx.globalAlpha = 0.1 + 0.07 * Math.sin(state.now * 9);
    ctx.strokeStyle = '#e84f4f';
    ctx.lineWidth = 26;
    ctx.strokeRect(0, 0, VIEW.w, VIEW.h);
    ctx.restore();
  }
}

function overlayCard(ctx, w, h) {
  ctx.fillStyle = 'rgba(12,8,26,0.68)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 640 - w / 2;
  const y = 400 - h / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 30;
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = '#2a1f47';
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 22);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  return { x, y };
}

function drawComplete(state, ctx) {
  const { x, y } = overlayCard(ctx, 520, 452);
  text(ctx, 'SCENE CLEARED!', 640, y + 56, 'bold 40px Georgia, serif', GOLD);
  text(ctx, state.level.name, 640, y + 94, 'italic 20px Georgia, serif', CREAM);
  for (let i = 0; i < 3; i++) {
    star(ctx, 640 + (i - 1) * 84, y + 152, 34, i < state.stars ? GOLD : 'rgba(246,234,210,0.18)');
  }
  const rows = [
    ['Differences found', `${state.found.size} of ${state.level.diffs.length}`],
    ['Time to spare', `${formatClock(state.timeLeft)}  (+${state.timeBonus} pts)`],
    ['Best streak', `×${state.bestStreak}`],
    ['Wrong guesses', `${state.mistakes}`],
    ['Hints used', `${state.hintsUsed}`],
    ['FINAL SCORE', state.score.toLocaleString('en-US')],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 200 + i * 32;
    const last = i === rows.length - 1;
    text(ctx, label, x + 64, ry, `${last ? 'bold ' : ''}19px Georgia, serif`, last ? GOLD : 'rgba(246,234,210,0.85)', 'left');
    text(ctx, value, x + 456, ry, `bold ${last ? 24 : 19}px Georgia, serif`, last ? GOLD : CREAM, 'right');
  });
  const hasNext = state.levelIndex < LEVELS.length - 1;
  if (hasNext) {
    button(state, ctx, 'next', 640 - 236, y + 414 - 26, 220, 46, 'Next scene →', { fill: '#7a2e44', font: 'bold 19px Georgia, serif' });
    button(state, ctx, 'replay', 640 + 16, y + 414 - 26, 220, 46, 'Replay scene', { font: 'bold 19px Georgia, serif' });
  } else {
    text(ctx, 'You cleared every scene in the atelier. Master spotter!', 640, y + 388, 'italic 17px Georgia, serif', '#ffe9a8');
    button(state, ctx, 'replay', 640 - 236, y + 414 - 26, 220, 46, 'Replay scene', { font: 'bold 19px Georgia, serif' });
    button(state, ctx, 'title', 640 + 16, y + 414 - 26, 220, 46, 'All scenes', { fill: '#7a2e44', font: 'bold 19px Georgia, serif' });
  }
}

function drawPausedOrTimeUp(state, ctx) {
  const timeUp = state.screen === 'timeup';
  const { y } = overlayCard(ctx, 500, 330);
  text(ctx, timeUp ? 'TIME UP!' : 'PAUSED', 640, y + 64, 'bold 42px Georgia, serif', timeUp ? '#ff9d9d' : GOLD);
  text(ctx, timeUp
    ? `${remaining(state)} difference${remaining(state) === 1 ? '' : 's'} stayed hidden in ${state.level.name}.`
    : 'The pictures are waiting, exactly as you left them.',
  640, y + 112, '18px Georgia, serif', CREAM);
  text(ctx, `Found ${state.found.size} of ${state.level.diffs.length} · Score ${state.score.toLocaleString('en-US')}`,
    640, y + 148, 'bold 20px Georgia, serif', '#ffe9a8');
  if (timeUp) {
    button(state, ctx, 'replay', 640 - 226, y + 196, 212, 48, 'Try again', { fill: '#7a2e44', font: 'bold 20px Georgia, serif' });
    button(state, ctx, 'title', 640 + 14, y + 196, 212, 48, 'All scenes', { font: 'bold 20px Georgia, serif' });
  } else {
    button(state, ctx, 'resume', 640 - 226, y + 196, 212, 48, 'Resume', { fill: '#7a2e44', font: 'bold 20px Georgia, serif' });
    button(state, ctx, 'replay', 640 + 14, y + 196, 212, 48, 'Restart', { font: 'bold 20px Georgia, serif' });
    button(state, ctx, 'title', 640 - 106, y + 258, 212, 44, 'All scenes', { font: 'bold 18px Georgia, serif' });
  }
}

function drawTitle(state, ctx) {
  if (!state.titlePanels) {
    state.titlePanels = LEVELS.map((level) => renderPanelPair(level, new Set()).original);
  }
  text(ctx, '✦ TWINLIGHT ATELIER ✦', 640, 74, 'bold 56px Georgia, serif', GOLD);
  text(ctx, 'Spot the difference — two pictures, one quiet lie after another',
    640, 122, 'italic 23px Georgia, serif', CREAM);
  text(ctx, 'Click either picture where something changed. Wrong guesses cost 5 seconds. Clear a scene to unlock the next.',
    640, 156, '17px Georgia, serif', 'rgba(246,234,210,0.75)');
  LEVELS.forEach((level, i) => {
    const x = 64 + i * 404;
    const y = 196;
    const locked = i > state.unlocked;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 18;
    rr(ctx, x, y, 360, 470, 18);
    ctx.fillStyle = '#2a1f47';
    ctx.fill();
    ctx.restore();
    rr(ctx, x, y, 360, 470, 18);
    ctx.strokeStyle = locked ? 'rgba(246,234,210,0.22)' : 'rgba(242,193,78,0.85)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.save();
    rr(ctx, x + 16, y + 16, 328, 306, 12);
    ctx.clip();
    ctx.drawImage(state.titlePanels[i], x + 16, y + 16, 328, 306);
    if (locked) {
      ctx.fillStyle = 'rgba(16,11,32,0.66)';
      ctx.fillRect(x + 16, y + 16, 328, 306);
      text(ctx, '🔒', x + 180, y + 158, '54px Georgia, serif', CREAM);
      text(ctx, 'Clear the scene before to unlock', x + 180, y + 206, 'italic 16px Georgia, serif', CREAM);
    }
    ctx.restore();
    text(ctx, `${i + 1}. ${level.name}`, x + 180, y + 352, 'bold 22px Georgia, serif', locked ? 'rgba(246,234,210,0.5)' : CREAM);
    text(ctx, `${level.diffs.length} differences · ${formatClock(level.seconds)} · ${level.hints} hints`,
      x + 180, y + 382, '16px Georgia, serif', 'rgba(246,234,210,0.75)');
    const best = state.best[level.id];
    if (best) {
      for (let s = 0; s < 3; s++) star(ctx, x + 132 + s * 30, y + 410, 12, s < best.stars ? GOLD : 'rgba(246,234,210,0.18)');
      text(ctx, `best ${best.score.toLocaleString('en-US')}`, x + 226, y + 411, '15px Georgia, serif', '#ffe9a8', 'left');
    }
    button(state, ctx, `level-${i}`, x + 80, y + 424 - 8, 200, 40,
      locked ? 'Locked' : best ? 'Play again' : 'Play scene',
      { disabled: locked, fill: '#7a2e44', font: 'bold 18px Georgia, serif' });
  });
  text(ctx, 'Keyboard: arrows move the reticle, Enter marks, Tab switches picture, H hint, M magnifier, P pause.',
    640, 716, '16px Georgia, serif', 'rgba(246,234,210,0.66)');
  ell(ctx, 640, 756, 300, 4, 'rgba(242,193,78,0.35)');
}

export function draw(state, ctx) {
  state.buttons = [];
  backdrop(ctx);
  if (state.screen === 'title') {
    drawTitle(state, ctx);
    return;
  }
  drawHeader(state, ctx);
  drawPanel(state, ctx, 0);
  drawPanel(state, ctx, 1);
  drawFooter(state, ctx);
  drawLens(state, ctx);
  if (state.screen === 'complete') drawComplete(state, ctx);
  if (state.screen === 'paused' || state.screen === 'timeup') drawPausedOrTimeUp(state, ctx);
}
