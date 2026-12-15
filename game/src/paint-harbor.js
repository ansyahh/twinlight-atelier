// Level 1 — Harbor at Dusk. A lighthouse, a sailboat and a cat on the pier,
// painted twice; `altered` holds the difference ids the right picture shows.

import { circ, ell, finishScene, glow, makeRng, poly, rr, seg, star, text } from './paint-common.js';

function skyAndSun(ctx, altered) {
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#2c2a5e');
  sky.addColorStop(0.45, '#7a4470');
  sky.addColorStop(0.78, '#e07a4e');
  sky.addColorStop(1, '#f7b267');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 340);
  glow(ctx, 392, 268, 150, 'rgba(255,176,92,0.9)', 0.5);
  circ(ctx, 392, 268, 44, '#ffd98a');
  circ(ctx, 392, 268, 36, '#ffe9b0');
  // Layered dusk clouds, identical in both pictures.
  const clouds = [[90, 70, 1], [250, 46, 0.8], [470, 120, 1.15], [150, 150, 0.7], [540, 52, 0.75]];
  for (const [cx, cy, s] of clouds) {
    ctx.fillStyle = 'rgba(74,44,96,0.72)';
    ell(ctx, cx, cy, 62 * s, 15 * s, 'rgba(74,44,96,0.72)');
    ell(ctx, cx - 34 * s, cy + 7 * s, 42 * s, 12 * s, 'rgba(96,54,104,0.66)');
    ell(ctx, cx + 38 * s, cy + 6 * s, 46 * s, 12 * s, 'rgba(255,150,104,0.4)');
  }
  // The bird flock; the altered picture sneaks in one more bird.
  const birds = [[356, 96], [392, 78], [470, 104], [502, 82], [322, 118]];
  if (altered.has('extra-bird')) birds.push([438, 86]);
  ctx.strokeStyle = '#241b3d';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  for (const [bx, by] of birds) {
    ctx.beginPath();
    ctx.moveTo(bx - 15, by + 4);
    ctx.quadraticCurveTo(bx - 5, by - 8, bx, by);
    ctx.quadraticCurveTo(bx + 5, by - 8, bx + 15, by + 4);
    ctx.stroke();
  }
  const rng = makeRng(41);
  ctx.fillStyle = 'rgba(255,240,200,0.8)';
  for (let i = 0; i < 46; i++) ctx.fillRect(rng() * 600, rng() * 130, 2, 2);
}

function lighthouse(ctx, altered) {
  // Rocky point and the striped tower.
  poly(ctx, [[8, 392], [52, 330], [132, 322], [188, 392]], '#3a2c50');
  poly(ctx, [[30, 392], [70, 344], [126, 340], [162, 392]], '#4a3763');
  const bands = ['#f3e5cf', '#c94f4f', '#f3e5cf', '#c94f4f', '#f3e5cf'];
  for (let i = 0; i < bands.length; i++) {
    const y = 150 + i * 36;
    const wTop = 40 + i * 4;
    const wBot = 44 + i * 4;
    let colour = bands[i];
    if (i === 1 && altered.has('lighthouse-stripe')) colour = '#2e8b8b';
    poly(ctx, [[96 - wTop / 2, y], [96 + wTop / 2, y], [96 + wBot / 2, y + 36], [96 - wBot / 2, y + 36]], colour);
  }
  rr(ctx, 88, 252, 16, 26, 7); ctx.fillStyle = '#33254d'; ctx.fill();
  circ(ctx, 96, 262, 4, '#ffd98a');
  // Lamp room and its beam sweeping the water.
  rr(ctx, 72, 122, 48, 30, 4); ctx.fillStyle = '#2c2145'; ctx.fill();
  glow(ctx, 96, 137, 58, 'rgba(255,214,120,0.95)', 0.75);
  rr(ctx, 84, 128, 24, 18, 3); ctx.fillStyle = '#ffe9a8'; ctx.fill();
  poly(ctx, [[66, 124], [96, 100], [126, 124]], '#8c3b4a');
  circ(ctx, 96, 98, 5, '#ffd98a');
  ctx.save();
  ctx.globalAlpha = 0.16;
  poly(ctx, [[108, 132], [430, 210], [430, 286], [108, 148]], '#ffe9a8');
  ctx.restore();
}

function shoreHouses(ctx, altered) {
  poly(ctx, [[428, 340], [470, 262], [600, 240], [600, 340]], '#46325e');
  const houses = [
    { x: 452, y: 272, w: 52, h: 48, wall: '#6b4a63', roof: '#3c2a52' },
    { x: 512, y: 250, w: 58, h: 62, wall: '#7a5468', roof: '#33254d' },
    { x: 560, y: 282, w: 44, h: 42, wall: '#5d4060', roof: '#2c2145' },
  ];
  houses.forEach((house, hi) => {
    ctx.fillStyle = house.wall;
    ctx.fillRect(house.x, house.y, house.w, house.h);
    poly(ctx, [[house.x - 5, house.y], [house.x + house.w / 2, house.y - 24], [house.x + house.w + 5, house.y]], house.roof);
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const wx = house.x + 9 + c * (house.w - 26);
        const wy = house.y + 10 + r * 24;
        // The tall house's upper-right window is the one that goes dark.
        const dark = altered.has('dark-window') && hi === 1 && r === 0 && c === 1;
        rr(ctx, wx, wy, 13, 15, 2);
        ctx.fillStyle = dark ? '#241b3d' : '#ffd98a';
        ctx.fill();
        seg(ctx, wx + 6.5, wy, wx + 6.5, wy + 15, 'rgba(60,36,60,0.7)', 1.6);
      }
    }
  });
}

function seaAndBoat(ctx, altered) {
  const sea = ctx.createLinearGradient(0, 330, 0, 480);
  sea.addColorStop(0, '#b45a63');
  sea.addColorStop(0.25, '#5e4470');
  sea.addColorStop(1, '#26355e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, 600, 150);
  // Sun glitter path and wave flecks, seeded so both pictures match.
  const rng = makeRng(97);
  for (let i = 0; i < 90; i++) {
    const y = 338 + rng() * 132;
    const spread = 26 + (y - 330) * 0.55;
    const x = 392 + (rng() - 0.5) * spread * 2;
    ctx.fillStyle = `rgba(255,${170 + Math.floor(rng() * 50)},110,${0.24 + rng() * 0.4})`;
    rr(ctx, x, y, 10 + rng() * 26, 2.6, 1.3); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(190,220,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = rng() * 590;
    const y = 342 + rng() * 126;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 9, y - 3.4, x + 18, y);
    ctx.stroke();
  }
  // The sailboat, mid-harbour.
  seg(ctx, 302, 214, 302, 368, '#2c2145', 5);
  poly(ctx, [[310, 222], [310, 344], [378, 344]], '#f6ead2');
  poly(ctx, [[294, 238], [294, 344], [240, 344]], '#e8b4a0');
  poly(ctx, [[310, 222], [378, 344], [310, 344]], 'rgba(201,79,79,0.16)');
  if (altered.has('sail-emblem')) {
    // A crescent moon where the star should be.
    ctx.save();
    ctx.translate(330, 292);
    ctx.beginPath();
    ctx.arc(0, 0, 17, Math.PI * 0.3, Math.PI * 1.7);
    ctx.arc(7, 0, 13.5, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fillStyle = '#2e6f8e';
    ctx.fill();
    ctx.restore();
  } else {
    star(ctx, 330, 292, 18, '#c94f4f');
  }
  poly(ctx, [[302, 214], [330, 222], [302, 232]], '#2e8b8b');
  poly(ctx, [[232, 368], [384, 368], [358, 398], [258, 398]], '#5a3a4e');
  ctx.fillStyle = '#7a4a5e';
  ctx.fillRect(232, 362, 152, 9);
  circ(ctx, 286, 352, 8, '#f2c49b'); // sailor
  poly(ctx, [[276, 360], [296, 360], [300, 368], [272, 368]], '#2e6f8e');
  ell(ctx, 308, 408, 84, 7, 'rgba(20,16,44,0.4)');
}

function pier(ctx, altered) {
  // Foreground pier: planks, posts, lanterns, bunting, crates and the cat.
  ctx.fillStyle = '#4a3049';
  ctx.fillRect(0, 472, 600, 88);
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#553759' : '#4a3049';
    ctx.fillRect(0, 472 + i * 10, 600, 9);
  }
  ctx.strokeStyle = 'rgba(20,12,30,0.55)';
  ctx.lineWidth = 2;
  for (let x = 24; x < 600; x += 56) seg(ctx, x, 474, x - 14, 558, 'rgba(20,12,30,0.4)', 2);
  for (const px of [40, 210, 420, 566]) {
    ctx.fillStyle = '#38243e';
    ctx.fillRect(px, 452, 12, 66);
  }
  // Two lantern posts; the left lamp is out in the altered picture.
  for (const [lx, id] of [[58, 'pier-lantern'], [548, null]]) {
    seg(ctx, lx, 472, lx, 414, '#2c1e38', 6);
    seg(ctx, lx, 414, lx + (lx < 300 ? 20 : -20), 414, '#2c1e38', 5);
    const hx = lx + (lx < 300 ? 20 : -20);
    const lit = !(id && altered.has(id));
    if (lit) glow(ctx, hx, 430, 46, 'rgba(255,196,96,0.95)', 0.8);
    rr(ctx, hx - 10, 416, 20, 26, 5);
    ctx.fillStyle = lit ? '#ffdf9e' : '#4c4266';
    ctx.fill();
    ctx.strokeStyle = '#2c1e38'; ctx.lineWidth = 3; ctx.stroke();
    poly(ctx, [[hx - 13, 418], [hx, 406], [hx + 13, 418]], '#2c1e38');
  }
  // Bunting strung between the posts; one flag changes colour.
  const flagColours = ['#e07a4e', '#2e8b8b', '#f2c14e', '#c94f6d', '#7fb069', '#5b8e7d', '#e07a4e', '#f2c14e', '#c94f6d', '#2e8b8b'];
  ctx.strokeStyle = 'rgba(30,20,44,0.85)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(70, 420);
  ctx.quadraticCurveTo(300, 492, 536, 420);
  ctx.stroke();
  for (let i = 0; i < flagColours.length; i++) {
    const t = 0.06 + i * 0.098;
    const x = (1 - t) * (1 - t) * 70 + 2 * (1 - t) * t * 300 + t * t * 536;
    const y = (1 - t) * (1 - t) * 420 + 2 * (1 - t) * t * 492 + t * t * 420;
    let colour = flagColours[i];
    if (i === 6 && altered.has('bunting-flag')) colour = '#8e6cc8';
    poly(ctx, [[x - 11, y], [x + 11, y + 2], [x, y + 24]], colour);
  }
  // Crates and a barrel at the right end; the crate stencil changes.
  for (const [cx, cy, s] of [[468, 486, 52], [468, 438, 44], [524, 492, 46]]) {
    ctx.fillStyle = '#8a5a44';
    ctx.fillRect(cx, cy, s, s * 0.82);
    ctx.strokeStyle = '#5e3a2c'; ctx.lineWidth = 3;
    ctx.strokeRect(cx, cy, s, s * 0.82);
    seg(ctx, cx, cy, cx + s, cy + s * 0.82, 'rgba(94,58,44,0.75)', 2.4);
    seg(ctx, cx + s, cy, cx, cy + s * 0.82, 'rgba(94,58,44,0.75)', 2.4);
  }
  text(ctx, altered.has('crate-mark') ? '⚓' : '✿', 494, 508, '26px Georgia, serif', '#f6ead2');
  ell(ctx, 442, 478, 17, 7, '#6b4232');
  ctx.fillStyle = '#7a4a38';
  ctx.fillRect(425, 478, 34, 44);
  ell(ctx, 442, 522, 17, 7, '#5e3a2c');
  seg(ctx, 425, 492, 459, 492, '#3c2a30', 4);
  seg(ctx, 425, 510, 459, 510, '#3c2a30', 4);
  // The harbour cat, sitting where it can watch the boats.
  const cat = '#453260';
  ell(ctx, 168, 508, 25, 19, cat);
  circ(ctx, 150, 486, 15, cat);
  poly(ctx, [[139, 478], [141, 464], [150, 474]], cat);
  poly(ctx, [[154, 474], [163, 464], [164, 479]], cat);
  circ(ctx, 145, 486, 2.2, '#ffd98a');
  circ(ctx, 156, 486, 2.2, '#ffd98a');
  ctx.strokeStyle = cat;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (altered.has('cat-tail')) {
    // Tail curled flat around its paws instead of held high.
    ctx.moveTo(190, 514);
    ctx.quadraticCurveTo(214, 522, 196, 532);
    ctx.quadraticCurveTo(182, 538, 168, 530);
  } else {
    ctx.moveTo(190, 506);
    ctx.quadraticCurveTo(216, 492, 208, 458);
  }
  ctx.stroke();
  ell(ctx, 150, 526, 13, 5, cat);
  ell(ctx, 178, 526, 13, 5, cat);
}

export function paintHarbor(ctx, altered) {
  skyAndSun(ctx, altered);
  shoreHouses(ctx, altered);
  seaAndBoat(ctx, altered);
  lighthouse(ctx, altered);
  pier(ctx, altered);
  finishScene(ctx, 600, 560, 7);
}
