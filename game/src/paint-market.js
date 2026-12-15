// Level 3 — Night Market in the Rain. Lanterns, wet stone and eleven small
// changes hiding in the reflections; the hardest hunt of the three.

import { circ, crescent, ell, finishScene, glow, makeRng, poly, rr, seg, star, text } from './paint-common.js';

function backdrop(ctx, altered) {
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#141a38');
  sky.addColorStop(0.55, '#27335e');
  sky.addColorStop(1, '#1a2447');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 560);
  // Rooftops and lit windows behind the stalls.
  const blocks = [[0, 92, 150], [138, 64, 170], [300, 104, 140], [432, 58, 168]];
  blocks.forEach(([bx, by, bw], bi) => {
    ctx.fillStyle = bi % 2 ? '#1e2a52' : '#232f5c';
    ctx.fillRect(bx, by, bw, 380 - by);
    poly(ctx, [[bx - 6, by], [bx + bw / 2, by - 30], [bx + bw + 6, by]], '#141c3c');
    const rng = makeRng(300 + bi);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < Math.floor(bw / 38); c++) {
        const wx = bx + 14 + c * 38;
        const wy = by + 22 + r * 52;
        if (wy > 330) continue;
        const lit = (bi === 3 && r === 0 && c === 3) ? true : rng() > 0.42;
        // One upstairs window on the right block goes dark in the twin.
        const dark = altered.has('upstairs-window') && bi === 3 && r === 0 && c === 3;
        rr(ctx, wx, wy, 20, 27, 3);
        ctx.fillStyle = dark || !lit ? '#10162e' : (rng() > 0.5 ? '#ffd98a' : '#ffb37a');
        ctx.fill();
        seg(ctx, wx + 10, wy, wx + 10, wy + 27, 'rgba(20,26,56,0.7)', 2);
      }
    }
  });
  crescent(ctx, 66, 52, 17, '#f6ead2');
}

function lanternStrings(ctx, altered) {
  // Two catenary strings of paper lanterns over the street.
  const strings = [
    { y0: 66, sag: 58, count: 9, seed: 5 },
    { y0: 128, sag: 44, count: 7, seed: 9 },
  ];
  const palette = ['#e86a5e', '#f2a65a', '#f2d06b', '#7fb069', '#5eb1b8', '#e88bb0'];
  strings.forEach((string, si) => {
    ctx.strokeStyle = 'rgba(10,14,34,0.9)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-6, string.y0);
    ctx.quadraticCurveTo(300, string.y0 + string.sag * 2, 606, string.y0 - 8);
    ctx.stroke();
    for (let i = 0; i < string.count; i++) {
      const t = 0.07 + (i * 0.86) / (string.count - 1);
      const x = (1 - t) * (1 - t) * -6 + 2 * (1 - t) * t * 300 + t * t * 606;
      const y = (1 - t) * (1 - t) * string.y0 + 2 * (1 - t) * t * (string.y0 + string.sag * 2) + t * t * (string.y0 - 8);
      let colour = palette[(i + si * 2) % palette.length];
      // The fourth lantern of the top string trades amber for violet.
      if (si === 0 && i === 3 && altered.has('lantern-colour')) colour = '#9a6ce8';
      seg(ctx, x, y, x, y + 12, 'rgba(10,14,34,0.9)', 2.4);
      glow(ctx, x, y + 30, 40, 'rgba(255,196,110,0.75)', 0.42);
      ell(ctx, x, y + 30, 17, 19, colour);
      ctx.strokeStyle = 'rgba(90,30,40,0.45)';
      ctx.lineWidth = 1.8;
      for (const off of [-9, 0, 9]) {
        ctx.beginPath();
        ctx.ellipse(x + off * 0.55, y + 30, 6, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#8c3b4a';
      ctx.fillRect(x - 7, y + 10, 14, 5);
      ctx.fillRect(x - 7, y + 46, 14, 5);
      seg(ctx, x, y + 51, x, y + 62, '#e8b45e', 2.6);
    }
  });
}

function leftStall(ctx, altered) {
  // Fruit stall: striped awning, crates of oranges and apples.
  ctx.fillStyle = '#4a3350';
  ctx.fillRect(24, 226, 216, 196);
  ctx.fillStyle = 'rgba(255,196,110,0.13)';
  ctx.fillRect(34, 238, 196, 150);
  glow(ctx, 132, 300, 130, 'rgba(255,196,110,0.8)', 0.4);
  for (let i = 0; i < 6; i++) {
    let colour = i % 2 ? '#f2e3c8' : '#c94f4f';
    // One cream stripe turns teal in the twin.
    if (i === 3 && altered.has('awning-stripe')) colour = '#2e8b8b';
    poly(ctx, [[18 + i * 38, 226], [56 + i * 38, 226], [52 + i * 38, 168], [22 + i * 38, 168]], colour);
  }
  for (let i = 0; i < 6; i++) circ(ctx, 37 + i * 38, 228, 9, i % 2 ? '#f2e3c8' : '#c94f4f');
  seg(ctx, 34, 226, 34, 430, '#2c2145', 8);
  seg(ctx, 230, 226, 230, 430, '#2c2145', 8);
  // Counter and fruit pyramids.
  ctx.fillStyle = '#6b4232';
  ctx.fillRect(20, 392, 228, 16);
  ctx.fillStyle = '#55352a';
  ctx.fillRect(28, 408, 212, 34);
  const piles = [
    { x: 76, colour: '#f28c3c', leaf: '#4e7d4a' },
    { x: 150, colour: '#d94f4f', leaf: '#63955c' },
    { x: 214, colour: '#f2d06b', leaf: '#4e7d4a' },
  ];
  piles.forEach((pile, pi) => {
    poly(ctx, [[pile.x - 34, 392], [pile.x + 34, 392], [pile.x + 26, 372], [pile.x - 26, 372]], '#8a5a44');
    const rows = [5, 4, 3];
    rows.forEach((count, row) => {
      for (let i = 0; i < count; i++) {
        // The top apple of the middle pile is missing in the twin.
        if (pi === 1 && row === 2 && i === 1 && altered.has('fruit-pile')) continue;
        const fx = pile.x + (i - (count - 1) / 2) * 15;
        const fy = 366 - row * 13;
        circ(ctx, fx, fy, 8.5, pile.colour);
        circ(ctx, fx - 3, fy - 3, 2.6, 'rgba(255,255,255,0.55)');
        ell(ctx, fx + 4, fy - 8, 5, 2.6, pile.leaf, -0.6);
      }
    });
  });
  // Price cards tucked into the crates.
  for (const [px, label] of [[76, '3'], [150, '5'], [214, '4']]) {
    rr(ctx, px - 11, 330, 22, 17, 2); ctx.fillStyle = '#f6ead2'; ctx.fill();
    text(ctx, label, px, 339, 'bold 13px Georgia, serif', '#8c3b4a');
  }
  // Hanging scale beside the awning.
  seg(ctx, 252, 240, 252, 282, '#c9ccd6', 2.6);
  seg(ctx, 228, 282, 276, 282, '#c9ccd6', 3);
  poly(ctx, [[214, 306], [242, 306], [228, 286]], '#c9a24e');
  poly(ctx, [[262, 306], [290, 306], [276, 286]], '#c9a24e');
  circ(ctx, 228, 298, 7, '#f28c3c');
  circ(ctx, 276, 298, 7, '#d94f4f');
}

function rightStall(ctx, altered) {
  // Noodle cart with steam, stools and a hanging sign.
  ctx.fillStyle = '#40305a';
  ctx.fillRect(392, 238, 192, 184);
  ctx.fillStyle = 'rgba(255,176,92,0.13)';
  ctx.fillRect(402, 250, 172, 140);
  glow(ctx, 488, 316, 124, 'rgba(255,176,92,0.85)', 0.42);
  for (let i = 0; i < 5; i++) {
    poly(ctx, [[386 + i * 42, 238], [428 + i * 42, 238], [424 + i * 42, 190], [390 + i * 42, 190]], i % 2 ? '#2e6f8e' : '#f2e3c8');
  }
  seg(ctx, 400, 238, 400, 430, '#241b3d', 8);
  seg(ctx, 576, 238, 576, 430, '#241b3d', 8);
  // Hanging sign: a star at home, a crescent in the twin.
  seg(ctx, 486, 196, 486, 214, '#c9a24e', 3);
  rr(ctx, 456, 214, 60, 44, 8); ctx.fillStyle = '#7a2e44'; ctx.fill();
  ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 3; ctx.stroke();
  if (altered.has('sign-glyph')) crescent(ctx, 486, 236, 14, '#ffe9a8');
  else star(ctx, 486, 236, 15, '#ffe9a8');
  // Counter, big broth pot and the served bowl.
  ctx.fillStyle = '#6b4232';
  ctx.fillRect(388, 396, 200, 15);
  ctx.fillStyle = '#4a3049';
  ctx.fillRect(396, 411, 184, 32);
  ell(ctx, 438, 368, 34, 12, '#8e97a8');
  ctx.fillStyle = '#6e7789';
  ctx.fillRect(404, 368, 68, 28);
  ell(ctx, 438, 396, 34, 9, '#565f73');
  ell(ctx, 438, 366, 29, 9, '#e8a558');
  ctx.strokeStyle = 'rgba(255,244,220,0.8)';
  ctx.lineWidth = 3.4;
  for (const sx of [424, 444]) {
    ctx.beginPath();
    ctx.moveTo(sx, 352);
    ctx.bezierCurveTo(sx - 9, 336, sx + 9, 326, sx, 308);
    ctx.stroke();
  }
  // The bowl on the counter; its egg half vanishes in the twin.
  poly(ctx, [[442, 378], [498, 378], [488, 402], [452, 402]], '#f6ead2');
  ell(ctx, 470, 378, 28, 8, '#e8a558');
  ctx.strokeStyle = '#f7d98a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(456 + i * 10, 376, 5, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  if (!altered.has('noodle-egg')) {
    ell(ctx, 484, 376, 9, 6, '#fdf6e3');
    circ(ctx, 484, 376, 3.6, '#f2a63c');
  }
  seg(ctx, 492, 374, 516, 348, '#8a5a44', 3.6);
  seg(ctx, 498, 378, 524, 356, '#8a5a44', 3.6);
  circ(ctx, 522, 392, 11, '#c94f4f');
  circ(ctx, 544, 392, 11, '#2e8b8b');
  // Stools in front of the cart.
  for (const sx of [428, 500]) {
    ell(ctx, sx, 452, 22, 7, '#8c3b4a');
    seg(ctx, sx - 14, 456, sx - 18, 486, '#5e2c3a', 5);
    seg(ctx, sx + 14, 456, sx + 18, 486, '#5e2c3a', 5);
  }
}

function streetLife(ctx, altered) {
  // Wet stone street with lantern reflections.
  const street = ctx.createLinearGradient(0, 428, 0, 560);
  street.addColorStop(0, '#2c3866');
  street.addColorStop(1, '#1a2447');
  ctx.fillStyle = street;
  ctx.fillRect(0, 428, 600, 132);
  const rng = makeRng(77);
  ctx.strokeStyle = 'rgba(160,190,235,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = 438 + rng() * 112;
    const x = rng() * 560;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 26 + rng() * 40, y);
    ctx.stroke();
  }
  // Puddles holding smeared lantern light; one reflection is missing.
  const puddles = [[120, 524, 74], [300, 540, 92], [408, 516, 66], [528, 536, 58]];
  puddles.forEach(([px, py, pw], pi) => {
    ell(ctx, px, py, pw / 2, 11, 'rgba(120,170,235,0.22)');
    const colours = ['rgba(232,106,94,0.75)', 'rgba(242,166,90,0.75)', 'rgba(242,208,107,0.75)'];
    for (let i = 0; i < 3; i++) {
      if (pi === 2 && i === 1 && altered.has('puddle-lantern')) continue;
      ctx.fillStyle = colours[i];
      rr(ctx, px - 20 + i * 16, py - 5 + (i % 2) * 4, 9, 3.4, 1.7);
      ctx.fill();
    }
  });
  // Two shoppers sharing the middle of the street.
  const shopper = (x, coat, skin, hat) => {
    poly(ctx, [[x - 17, 452], [x + 17, 452], [x + 12, 386], [x - 12, 386]], coat);
    circ(ctx, x, 372, 13, skin);
    if (hat) {
      ell(ctx, x, 362, 20, 6, hat);
      rr(ctx, x - 11, 344, 22, 18, 6); ctx.fillStyle = hat; ctx.fill();
    }
    seg(ctx, x - 8, 452, x - 10, 488, '#1c2447', 8);
    seg(ctx, x + 8, 452, x + 12, 488, '#1c2447', 8);
  };
  shopper(292, '#7a4a8e', '#f2c49b', '#f2c14e');
  shopper(368, '#2e6f8e', '#d99a6c', null);
  // The big umbrella over them; its dots come and go.
  seg(ctx, 330, 330, 330, 404, '#241b3d', 5);
  ctx.beginPath();
  ctx.arc(330, 332, 86, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = '#c94f6d';
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.arc(330, 332, 86, Math.PI, Math.PI * 1.5);
  ctx.lineTo(330, 332);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 7; i++) circ(ctx, 258 + i * 24, 330, 7, '#a83a58');
  if (!altered.has('umbrella-dots')) {
    const dots = [[282, 292], [318, 272], [356, 288], [300, 314], [348, 316], [384, 306]];
    for (const [dx, dy] of dots) circ(ctx, dx, dy, 6, '#f6ead2');
  }
  seg(ctx, 330, 246, 330, 258, '#f2c14e', 4);
  // Bicycle leaning at the left; its basket flowers change colour.
  ctx.strokeStyle = '#9fb4c8';
  ctx.lineWidth = 4;
  for (const wx of [58, 138]) {
    ctx.beginPath(); ctx.arc(wx, 512, 27, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4;
      seg(ctx, wx - Math.cos(a) * 25, 512 - Math.sin(a) * 25, wx + Math.cos(a) * 25, 512 + Math.sin(a) * 25, 'rgba(159,180,200,0.6)', 1.8);
    }
  }
  seg(ctx, 58, 512, 96, 468, '#5eb1b8', 5);
  seg(ctx, 96, 468, 138, 512, '#5eb1b8', 5);
  seg(ctx, 96, 468, 122, 468, '#5eb1b8', 5);
  seg(ctx, 122, 468, 138, 512, '#5eb1b8', 5);
  seg(ctx, 84, 460, 104, 460, '#33203c', 6);
  poly(ctx, [[126, 452], [158, 452], [152, 480], [132, 480]], '#8a5a44');
  const flower = altered.has('bicycle-basket') ? '#5eb1b8' : '#e88bb0';
  for (const [fx, fy] of [[134, 448], [144, 442], [154, 448]]) {
    star(ctx, fx, fy, 8, flower, 6);
    circ(ctx, fx, fy, 3, '#f2c14e');
  }
  // Market cat on a crate, bell on its collar — or not.
  ctx.fillStyle = '#6b4232';
  ctx.fillRect(226, 500, 72, 44);
  ctx.strokeStyle = '#4a2c20'; ctx.lineWidth = 3;
  ctx.strokeRect(226, 500, 72, 44);
  seg(ctx, 226, 500, 298, 544, 'rgba(74,44,32,0.8)', 2.6);
  seg(ctx, 298, 500, 226, 544, 'rgba(74,44,32,0.8)', 2.6);
  const cat = '#4a3a68';
  ell(ctx, 262, 484, 24, 17, cat);
  circ(ctx, 246, 464, 14, cat);
  poly(ctx, [[236, 456], [238, 443], [246, 452]], cat);
  poly(ctx, [[250, 452], [258, 443], [259, 457]], cat);
  circ(ctx, 241, 464, 2.1, '#ffd98a');
  circ(ctx, 252, 464, 2.1, '#ffd98a');
  ctx.strokeStyle = '#c94f4f';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(246, 472, 11, 0.25, Math.PI - 0.25); ctx.stroke();
  if (!altered.has('cat-bell')) circ(ctx, 246, 484, 5.5, '#f2c14e');
  ctx.strokeStyle = cat;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(284, 488);
  ctx.quadraticCurveTo(306, 480, 300, 452);
  ctx.stroke();
  // Little wooden arrow sign at the right; it points the other way.
  seg(ctx, 540, 486, 540, 540, '#4a3049', 7);
  const dir = altered.has('arrow-sign') ? -1 : 1;
  poly(ctx, [
    [540 - 26 * dir, 448], [540 + 22 * dir, 448], [540 + 40 * dir, 462],
    [540 + 22 * dir, 476], [540 - 26 * dir, 476],
  ], '#8a5a44');
  text(ctx, '麺', 540, 463, 'bold 17px Georgia, serif', '#f6ead2');
  // Rain, seeded so both pictures get the same weather.
  const rain = makeRng(1234);
  ctx.strokeStyle = 'rgba(190,220,255,0.34)';
  ctx.lineWidth = 1.7;
  for (let i = 0; i < 150; i++) {
    const x = rain() * 612 - 6;
    const y = rain() * 560;
    seg(ctx, x, y, x - 5, y + 15, 'rgba(190,220,255,0.34)', 1.7);
  }
}

export function paintMarket(ctx, altered) {
  backdrop(ctx, altered);
  leftStall(ctx, altered);
  rightStall(ctx, altered);
  streetLife(ctx, altered);
  lanternStrings(ctx, altered);
  finishScene(ctx, 600, 560, 17);
}
