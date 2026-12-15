// Scene dispatcher: paints one picture of a level into any 600 x 560 canvas
// context. An empty `altered` set paints the original; the full set paints
// its twin with every difference showing.

import { paintHarbor } from './paint-harbor.js';
import { paintDesk } from './paint-desk.js';
import { paintMarket } from './paint-market.js';

const PAINTERS = {
  harbor: paintHarbor,
  desk: paintDesk,
  market: paintMarket,
};

export function paintScene(ctx, levelId, altered) {
  const paint = PAINTERS[levelId] || paintHarbor;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 600, 560);
  ctx.clip();
  paint(ctx, altered);
  ctx.restore();
}

// Renders both pictures of a level once, offscreen. The game then blits
// these every frame and draws markers, hints and the magnifier over them,
// which keeps the animation smooth however detailed the painting gets.
export function renderPanelPair(level, altered) {
  const make = (set) => {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 560;
    paintScene(canvas.getContext('2d'), level.id, set);
    return canvas;
  };
  return { original: make(new Set()), twin: make(altered) };
}
