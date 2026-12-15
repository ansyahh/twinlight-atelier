// Level 2 — The Clockmaker's Desk. A lamplit workshop wall and bench; the
// altered picture changes nine small things a clockmaker would notice.

import { circ, crescent, ell, finishScene, glow, makeRng, poly, rr, seg, star, text } from './paint-common.js';

function wallAndWindow(ctx, altered) {
  const wall = ctx.createLinearGradient(0, 0, 0, 410);
  wall.addColorStop(0, '#4a3350');
  wall.addColorStop(1, '#6b4258');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 600, 410);
  // Faint damask diamonds on the wallpaper.
  ctx.strokeStyle = 'rgba(255,214,170,0.07)';
  ctx.lineWidth = 1.6;
  for (let x = -40; x < 640; x += 44) {
    for (let y = 8; y < 410; y += 44) {
      ctx.beginPath();
      ctx.moveTo(x + 22, y);
      ctx.lineTo(x + 44, y + 22);
      ctx.lineTo(x + 22, y + 44);
      ctx.lineTo(x, y + 22);
      ctx.closePath();
      ctx.stroke();
    }
  }
  // Tall window with the night outside; the moon flips in the twin.
  rr(ctx, 492, 30, 92, 176, 40); ctx.fillStyle = '#1d2347'; ctx.fill();
  const rng = makeRng(23);
  ctx.fillStyle = 'rgba(255,244,200,0.9)';
  for (let i = 0; i < 30; i++) ctx.fillRect(500 + rng() * 76, 40 + rng() * 156, 2, 2);
  crescent(ctx, 548, 84, 21, '#ffe9a8', altered.has('moon-flip'));
  poly(ctx, [[492, 206], [530, 158], [562, 186], [584, 166], [584, 206]], '#141a38');
  ctx.strokeStyle = '#33203c';
  ctx.lineWidth = 8;
  rr(ctx, 492, 30, 92, 176, 40); ctx.stroke();
  seg(ctx, 538, 34, 538, 204, '#33203c', 5);
  seg(ctx, 496, 118, 580, 118, '#33203c', 5);
  // Curtains tied back.
  poly(ctx, [[486, 24], [516, 24], [504, 150], [486, 196]], '#8c3b57');
  poly(ctx, [[590, 24], [562, 24], [574, 150], [590, 196]], '#8c3b57');
  circ(ctx, 500, 146, 6, '#f2c14e');
  circ(ctx, 578, 146, 6, '#f2c14e');
}

function wallClock(ctx, altered) {
  glow(ctx, 148, 138, 96, 'rgba(255,196,110,0.5)', 0.35);
  circ(ctx, 148, 138, 68, '#33203c');
  circ(ctx, 148, 138, 60, '#f6ead2');
  circ(ctx, 148, 138, 52, '#fdf6e3');
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const big = i % 3 === 0;
    seg(ctx, 148 + Math.cos(a) * 44, 138 + Math.sin(a) * 44,
      148 + Math.cos(a) * (big ? 36 : 40), 138 + Math.sin(a) * (big ? 36 : 40), '#5a3a4e', big ? 4 : 2.4);
  }
  text(ctx, 'XII', 148, 104, 'bold 15px Georgia, serif', '#5a3a4e');
  text(ctx, 'VI', 148, 174, 'bold 15px Georgia, serif', '#5a3a4e');
  // Original reads ten past ten; the twin has drifted to twenty to four.
  const hands = altered.has('clock-hands')
    ? [[-0.42, 30, 6], [2.35, 42, 4]]
    : [[-2.25, 30, 6], [-0.92, 42, 4]];
  for (const [angle, len, w] of hands) {
    seg(ctx, 148, 138, 148 + Math.cos(angle) * len, 138 + Math.sin(angle) * len, '#33203c', w);
  }
  circ(ctx, 148, 138, 6, '#c94f4f');
  // Pendulum case below the dial.
  rr(ctx, 124, 204, 48, 92, 10); ctx.fillStyle = '#4a2c40'; ctx.fill();
  rr(ctx, 132, 212, 32, 76, 8); ctx.fillStyle = 'rgba(180,220,235,0.18)'; ctx.fill();
  seg(ctx, 148, 214, 160, 262, '#c9a24e', 3);
  circ(ctx, 162, 270, 12, '#f2c14e');
  circ(ctx, 162, 270, 8, '#d99a35');
}

function shelves(ctx, altered) {
  // Two shelves of jars, books and clock parts between clock and window.
  for (const shelfY of [206, 288]) {
    ctx.fillStyle = '#4a2c40';
    ctx.fillRect(238, shelfY, 224, 10);
    poly(ctx, [[252, shelfY + 10], [268, shelfY + 10], [252, shelfY + 30]], '#38203a');
    poly(ctx, [[446, shelfY + 10], [430, shelfY + 10], [446, shelfY + 30]], '#38203a');
  }
  // Jars of gears and screws; one jar's marbles change colour.
  const jars = [[262, 206], [332, 206], [392, 206]];
  jars.forEach(([jx, base], ji) => {
    rr(ctx, jx - 22, base - 56, 44, 56, 8);
    ctx.fillStyle = 'rgba(190,226,235,0.28)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(230,245,250,0.75)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = '#8c5a44';
    ctx.fillRect(jx - 24, base - 64, 48, 10);
    const rng = makeRng(60 + ji);
    for (let i = 0; i < 12; i++) {
      let colour = ['#c94f4f', '#2e8b8b', '#f2c14e', '#7fb069'][Math.floor(rng() * 4)];
      if (ji === 1 && altered.has('jar-marbles')) colour = '#8e6cc8';
      circ(ctx, jx - 14 + rng() * 28, base - 10 - rng() * 30, 5.5, colour);
    }
  });
  // Books on the lower shelf; the teal volume vanishes in the twin.
  const books = [
    [258, 52, '#8c3b57'], [276, 60, '#2e6f8e'], [296, 48, '#c9862e'], [314, 58, '#5b8e7d'],
    [406, 56, '#7a4a8e'], [426, 50, '#2e8b8b'], [444, 60, '#a84a4a'],
  ];
  for (const [bx, bh, colour] of books) {
    if (colour === '#2e8b8b' && altered.has('missing-book')) continue;
    rr(ctx, bx, 288 - bh, 17, bh, 3);
    ctx.fillStyle = colour;
    ctx.fill();
    seg(ctx, bx + 3, 288 - bh + 10, bx + 14, 288 - bh + 10, 'rgba(246,234,210,0.8)', 2.4);
    seg(ctx, bx + 3, 288 - 12, bx + 14, 288 - 12, 'rgba(246,234,210,0.8)', 2.4);
  }
  // A brass gear and a small hourglass fill the gap between book runs.
  ctx.save();
  ctx.translate(362, 258);
  ctx.fillStyle = '#c9a24e';
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.fillRect(-5, -30, 10, 13);
    ctx.restore();
  }
  circ(ctx, 0, 0, 22, '#d99a35');
  circ(ctx, 0, 0, 9, '#6b4258');
  ctx.restore();
  // Calendar page pinned beside the window; the day number moves on.
  rr(ctx, 452, 84, 40, 62, 3); ctx.fillStyle = '#f6ead2'; ctx.fill();
  ctx.fillStyle = '#c94f4f';
  ctx.fillRect(452, 84, 40, 15);
  text(ctx, 'DEC', 472, 92, 'bold 10px Georgia, serif', '#fdf6e3');
  text(ctx, altered.has('calendar-day') ? '16' : '15', 472, 122, 'bold 27px Georgia, serif', '#33203c');
  circ(ctx, 472, 80, 4, '#f2c14e');
  // Hanging keys on hooks under the shelf.
  for (const kx of [272, 308, 344]) {
    circ(ctx, kx, 326, 7, 'none');
    ctx.strokeStyle = '#c9a24e'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(kx, 326, 7, 0, Math.PI * 2); ctx.stroke();
    seg(ctx, kx, 333, kx, 356, '#c9a24e', 4);
    seg(ctx, kx, 350, kx + 9, 350, '#c9a24e', 4);
    seg(ctx, kx, 358, kx + 7, 358, '#c9a24e', 4);
  }
}

function desk(ctx, altered) {
  // Bench top and front, with drawer knobs.
  const top = ctx.createLinearGradient(0, 398, 0, 560);
  top.addColorStop(0, '#8a5a44');
  top.addColorStop(0.16, '#75503e');
  top.addColorStop(1, '#4a3049');
  ctx.fillStyle = top;
  ctx.fillRect(0, 398, 600, 162);
  ctx.fillStyle = 'rgba(255,214,170,0.16)';
  ctx.fillRect(0, 398, 600, 5);
  for (const dx of [36, 228, 420]) {
    rr(ctx, dx, 502, 150, 42, 6);
    ctx.strokeStyle = 'rgba(30,18,36,0.65)';
    ctx.lineWidth = 3;
    ctx.stroke();
    circ(ctx, dx + 75, 523, 6, '#f2c14e');
  }
  // Blueprint sheet with a gear sketch, centre bench.
  ctx.save();
  ctx.translate(330, 452);
  ctx.rotate(-0.045);
  rr(ctx, -96, -44, 192, 92, 4); ctx.fillStyle = '#2e5f7a'; ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,250,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-38, 0, 27, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(-38, 0, 15, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    seg(ctx, -38 + Math.cos(a) * 27, Math.sin(a) * 27, -38 + Math.cos(a) * 35, Math.sin(a) * 35, 'rgba(220,240,250,0.85)', 3);
  }
  for (let i = 0; i < 4; i++) seg(ctx, 16, -26 + i * 16, 82, -26 + i * 16, 'rgba(220,240,250,0.55)', 2.4);
  ctx.restore();
  // Tools: screwdrivers and tweezers laid in a row.
  for (let i = 0; i < 3; i++) {
    const tx = 452 + i * 26;
    seg(ctx, tx, 428, tx + 8, 466, '#c9ccd6', 3.4);
    rr(ctx, tx - 5, 406, 12, 26, 5);
    ctx.fillStyle = ['#c94f4f', '#2e8b8b', '#f2c14e'][i];
    ctx.fill();
  }
  // Spectacles resting by the blueprint.
  ctx.strokeStyle = '#d9b45e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(238, 486, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(278, 486, 17, 0, Math.PI * 2); ctx.stroke();
  seg(ctx, 255, 482, 261, 482, '#d9b45e', 3);
  seg(ctx, 221, 482, 202, 472, '#d9b45e', 3);
  seg(ctx, 295, 482, 314, 472, '#d9b45e', 3);
}

function lampAndTea(ctx, altered) {
  // Anglepoise-style lamp; its shade is teal in the twin, cream at home.
  ell(ctx, 96, 452, 40, 10, '#33203c');
  seg(ctx, 96, 450, 74, 372, '#33203c', 8);
  seg(ctx, 74, 372, 112, 330, '#33203c', 8);
  circ(ctx, 74, 372, 9, '#c9a24e');
  glow(ctx, 122, 352, 104, 'rgba(255,206,110,0.95)', 0.55);
  poly(ctx, [[86, 322], [138, 330], [152, 372], [78, 364]], altered.has('lamp-shade') ? '#2e8b8b' : '#e8d9b8');
  ell(ctx, 115, 368, 34, 9, '#ffe9a8', 0.12);
  circ(ctx, 115, 366, 10, '#fff3c4');
  // Teacup with steam; the spoon is gone in the twin.
  ell(ctx, 214, 462, 40, 9, '#e8d9b8');
  poly(ctx, [[186, 428], [242, 428], [234, 458], [194, 458]], '#f6ead2');
  ell(ctx, 214, 428, 28, 7, '#a85f35');
  ctx.strokeStyle = '#f6ead2';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(248, 442, 12, -1.1, 1.1); ctx.stroke();
  star(ctx, 214, 444, 8, '#c94f6d');
  ctx.strokeStyle = 'rgba(255,244,220,0.75)';
  ctx.lineWidth = 3;
  for (const sx of [202, 220]) {
    ctx.beginPath();
    ctx.moveTo(sx, 414);
    ctx.bezierCurveTo(sx - 8, 398, sx + 8, 388, sx, 372);
    ctx.stroke();
  }
  if (!altered.has('teacup-spoon')) {
    seg(ctx, 252, 462, 282, 474, '#c9ccd6', 4.4);
    ell(ctx, 288, 476, 10, 6, '#dde2ec', 0.5);
  }
}

function watchAndPlant(ctx, altered) {
  // Open pocket watch on the blueprint's corner; its hand has moved.
  glow(ctx, 362, 458, 52, 'rgba(255,214,140,0.6)', 0.4);
  circ(ctx, 362, 458, 37, '#c9a24e');
  circ(ctx, 362, 458, 31, '#fdf6e3');
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    seg(ctx, 362 + Math.cos(a) * 25, 458 + Math.sin(a) * 25, 362 + Math.cos(a) * 29, 458 + Math.sin(a) * 29, '#8a5a44', 2.2);
  }
  const minute = altered.has('watch-hand') ? 0.7 : -1.85;
  seg(ctx, 362, 458, 362 + Math.cos(minute) * 24, 458 + Math.sin(minute) * 24, '#33203c', 3.4);
  seg(ctx, 362, 458, 362 + Math.cos(2.6) * 16, 458 + Math.sin(2.6) * 16, '#33203c', 4.4);
  circ(ctx, 362, 458, 4.4, '#c94f4f');
  circ(ctx, 362, 416, 8, 'none');
  ctx.strokeStyle = '#c9a24e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(362, 414, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(370, 410);
  ctx.bezierCurveTo(420, 392, 448, 420, 470, 452);
  ctx.strokeStyle = 'rgba(201,162,78,0.8)';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // Potted plant on a stool; its single flower changes colour.
  ctx.fillStyle = '#4a2c40';
  ctx.fillRect(492, 452, 64, 10);
  ctx.fillRect(500, 462, 8, 52);
  ctx.fillRect(540, 462, 8, 52);
  poly(ctx, [[500, 404], [548, 404], [540, 452], [508, 452]], '#b45a4a');
  ctx.fillStyle = '#8c4238';
  ctx.fillRect(496, 396, 56, 13);
  const leaves = [[524, 356, -0.5], [500, 372, -1.1], [548, 372, 1.1], [510, 344, -0.9], [540, 344, 0.9], [524, 382, 0]];
  for (const [lx, ly, rot] of leaves) ell(ctx, lx, ly, 11, 24, '#4e7d4a', rot);
  for (const [lx, ly, rot] of leaves) ell(ctx, lx, ly - 3, 6, 17, '#63955c', rot);
  star(ctx, 522, 352, 13, altered.has('plant-flower') ? '#8e6cc8' : '#e86a92', 6);
  circ(ctx, 522, 352, 5, '#f2c14e');
}

export function paintDesk(ctx, altered) {
  wallAndWindow(ctx, altered);
  wallClock(ctx, altered);
  shelves(ctx, altered);
  desk(ctx, altered);
  lampAndTea(ctx, altered);
  watchAndPlant(ctx, altered);
  finishScene(ctx, 600, 560, 11);
}
