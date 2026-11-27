// game/audio.js — every sound is synthesised with WebAudio. No audio files,
// no network. The context is created on the first key press or click, so the
// browser's autoplay rules are respected and the game stays silent until played.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = 0;
    this.musicStep = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noise(dur, vol, lowpass) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 1200;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t);
  }

  gobble() {
    // A cheerful two-note gobble: low honk, then a quick flutter up.
    this.tone(220, 0.09, 'sawtooth', 0.08, 160);
    setTimeout(() => this.tone(330, 0.08, 'square', 0.06, 420), 90);
    setTimeout(() => this.tone(280, 0.07, 'square', 0.05, 380), 170);
  }

  corn() { this.tone(660, 0.08, 'sine', 0.1, 990); }
  decoy() { this.tone(520, 0.12, 'triangle', 0.1, 260); this.noise(0.15, 0.06, 900); }
  burst() { this.noise(0.25, 0.14, 2400); this.tone(180, 0.2, 'sine', 0.08, 420); }
  spotted() {
    // Alarm: two rising stabs when the farmer sees the turkey.
    this.tone(440, 0.12, 'square', 0.09, 660);
    setTimeout(() => this.tone(440, 0.12, 'square', 0.09, 660), 130);
  }
  hit() { this.noise(0.2, 0.16, 700); this.tone(140, 0.25, 'sawtooth', 0.1, 60); }
  knifeWhistle() { this.tone(1400, 0.35, 'sine', 0.04, 500); }
  sizzle() { this.noise(0.4, 0.05, 3200); }
  caught() {
    [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.11), i * 170));
  }
  escaped() {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.2, 'triangle', 0.11), i * 130));
    setTimeout(() => this.gobble(), 560);
  }
  click() { this.tone(880, 0.05, 'sine', 0.07); }

  // A tiny plucky bass line that ticks along under play, never a melody file.
  musicTick(dt, playing) {
    if (!this.ctx || this.muted || !playing) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    this.musicTimer = 0.24;
    const bass = [131, 131, 165, 196, 165, 131, 110, 147];
    const note = bass[this.musicStep % bass.length];
    this.musicStep += 1;
    this.tone(note, 0.2, 'triangle', 0.045);
  }
}
