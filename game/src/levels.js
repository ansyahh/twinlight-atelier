// The three scenes of Twinlight Atelier and every difference hidden in them.
// Coordinates live in panel space: each picture is 600 x 560. The right-hand
// picture is painted with the listed ids altered; the left is the original.
// A click within `r` pixels of a centre, on either picture, finds it.

export const PANEL_W = 600;
export const PANEL_H = 560;

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Harbor at Dusk',
    sub: 'Level 1 · a gentle first hunt',
    seconds: 150,
    hints: 3,
    diffs: [
      { id: 'lighthouse-stripe', x: 96, y: 204, r: 40, label: 'the lighthouse band' },
      { id: 'extra-bird', x: 438, y: 86, r: 38, label: 'a bird too many' },
      { id: 'sail-emblem', x: 330, y: 292, r: 42, label: 'the sail emblem' },
      { id: 'dark-window', x: 556, y: 264, r: 36, label: 'a window gone dark' },
      { id: 'pier-lantern', x: 78, y: 430, r: 38, label: 'the pier lantern' },
      { id: 'bunting-flag', x: 372, y: 458, r: 38, label: 'one bunting flag' },
      { id: 'cat-tail', x: 168, y: 500, r: 40, label: "the cat's tail" },
      { id: 'crate-mark', x: 494, y: 508, r: 40, label: 'the crate mark' },
    ],
  },
  {
    id: 'desk',
    name: "The Clockmaker's Desk",
    sub: 'Level 2 · smaller, sneakier changes',
    seconds: 180,
    hints: 3,
    diffs: [
      { id: 'clock-hands', x: 148, y: 138, r: 46, label: 'the wall clock hands' },
      { id: 'calendar-day', x: 472, y: 115, r: 40, label: 'the calendar day' },
      { id: 'moon-flip', x: 548, y: 82, r: 36, label: 'the moon in the window' },
      { id: 'jar-marbles', x: 332, y: 172, r: 38, label: 'the jar of marbles' },
      { id: 'missing-book', x: 435, y: 262, r: 38, label: 'a book from the shelf' },
      { id: 'lamp-shade', x: 112, y: 348, r: 42, label: 'the lamp shade' },
      { id: 'teacup-spoon', x: 256, y: 458, r: 40, label: 'the spoon by the tea' },
      { id: 'watch-hand', x: 362, y: 458, r: 42, label: 'the pocket watch hand' },
      { id: 'plant-flower', x: 522, y: 360, r: 40, label: 'the plant flower' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market in the Rain',
    sub: 'Level 3 · eleven quiet little lies',
    seconds: 210,
    hints: 3,
    diffs: [
      { id: 'lantern-colour', x: 234, y: 148, r: 38, label: 'one lantern in the string' },
      { id: 'awning-stripe', x: 148, y: 197, r: 42, label: 'the awning stripes' },
      { id: 'sign-glyph', x: 486, y: 236, r: 40, label: 'the hanging sign' },
      { id: 'upstairs-window', x: 566, y: 94, r: 36, label: 'the upstairs window' },
      { id: 'fruit-pile', x: 150, y: 352, r: 42, label: 'the fruit pile' },
      { id: 'umbrella-dots', x: 330, y: 300, r: 44, label: 'the umbrella pattern' },
      { id: 'noodle-egg', x: 470, y: 386, r: 40, label: 'the noodle bowl' },
      { id: 'bicycle-basket', x: 142, y: 462, r: 42, label: 'the bicycle basket' },
      { id: 'cat-bell', x: 250, y: 486, r: 38, label: "the cat's bell" },
      { id: 'puddle-lantern', x: 408, y: 516, r: 42, label: 'a lantern in the puddle' },
      { id: 'arrow-sign', x: 540, y: 462, r: 38, label: 'the little arrow sign' },
    ],
  },
];

export function levelById(id) {
  return LEVELS.find((level) => level.id === id) || LEVELS[0];
}

export function alteredSet(level) {
  return new Set(level.diffs.map((diff) => diff.id));
}
