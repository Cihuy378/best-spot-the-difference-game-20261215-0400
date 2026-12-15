// audio.js — tiny WebAudio chimes, synthesized on the spot. No files,
// no network: a found difference rings a little two-note bell, a miss
// thuds softly, and finishing a postcard plays a short fanfare.

export class SoundKit {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  tone(freq, at, dur, type, gain) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0, ctx.currentTime + at);
    amp.gain.linearRampToValueAtTime(gain, ctx.currentTime + at + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + at);
    osc.stop(ctx.currentTime + at + dur + 0.05);
  }

  found(streak) {
    const lift = Math.min(streak, 8) * 40;
    this.tone(880 + lift, 0, 0.28, 'sine', 0.16);
    this.tone(1318 + lift, 0.07, 0.34, 'sine', 0.13);
    this.tone(1760 + lift, 0.14, 0.22, 'triangle', 0.06);
  }

  miss() {
    this.tone(196, 0, 0.2, 'triangle', 0.12);
    this.tone(147, 0.06, 0.24, 'triangle', 0.1);
  }

  hint() {
    this.tone(1046, 0, 0.18, 'sine', 0.1);
    this.tone(1568, 0.09, 0.24, 'sine', 0.09);
  }

  fanfare() {
    const notes = [523, 659, 784, 1046, 784, 1046, 1318];
    notes.forEach((freq, i) => this.tone(freq, i * 0.11, 0.42, 'triangle', 0.14));
  }

  click() {
    this.tone(660, 0, 0.07, 'triangle', 0.05);
  }
}
