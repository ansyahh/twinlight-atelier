// Every sound in Twinlight Atelier is synthesised with WebAudio oscillators:
// a rising chime for each find, a soft thud for a wrong guess, a shimmer for
// a hint and a little fanfare when a scene is cleared. No audio files ship.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, seconds, { type = 'sine', gain = 0.16, delay = 0, slide = 0 } = {}) {
    if (!this.enabled) return;
    this.wake();
    if (!this.ctx) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), start + seconds);
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(gain, start + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  // The chime climbs a pentatonic ladder as the streak grows, so a run of
  // finds literally sounds like it is going somewhere.
  found(streak) {
    const ladder = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    const base = ladder[Math.min(streak, ladder.length - 1)];
    this.tone(base, 0.34, { type: 'sine', gain: 0.2 });
    this.tone(base * 1.5, 0.3, { type: 'triangle', gain: 0.12, delay: 0.055 });
    this.tone(base * 2, 0.42, { type: 'sine', gain: 0.09, delay: 0.11 });
  }

  wrong() {
    this.tone(148, 0.22, { type: 'triangle', gain: 0.18, slide: -52 });
    this.tone(96, 0.26, { type: 'sine', gain: 0.14, delay: 0.02, slide: -30 });
  }

  hint() {
    [880, 1108.7, 1318.5].forEach((freq, i) =>
      this.tone(freq, 0.3, { type: 'sine', gain: 0.09, delay: i * 0.07 }));
  }

  tick() {
    this.tone(1180, 0.06, { type: 'square', gain: 0.045 });
  }

  click() {
    this.tone(660, 0.08, { type: 'triangle', gain: 0.1 });
  }

  complete() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) =>
      this.tone(freq, 0.55, { type: 'triangle', gain: 0.16, delay: i * 0.11 }));
    this.tone(261.63, 0.9, { type: 'sine', gain: 0.12, delay: 0.1 });
  }

  timeUp() {
    [392, 329.63, 261.63].forEach((freq, i) =>
      this.tone(freq, 0.42, { type: 'triangle', gain: 0.15, delay: i * 0.16 }));
  }
}
