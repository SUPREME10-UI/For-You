/**
 * Lightweight Web Audio API romantic music box / soft piano synthesizer.
 * Requires a direct user gesture (tap/click) to start playback.
 * Never autoplays on load and has zero external audio file dependencies.
 */

// Gentle romantic progression in C major / Fmaj7 (6/8 lilt)
const MELODY_SEQUENCE = [
  // Bar 1: Fmaj7
  { freq: 349.23, dur: 0.72, bass: 174.61 }, // F4 + F3
  { freq: 440.0, dur: 0.72 }, // A4
  { freq: 523.25, dur: 0.72 }, // C5
  { freq: 659.25, dur: 1.44 }, // E5
  { freq: 587.33, dur: 0.72 }, // D5

  // Bar 2: G6 / E
  { freq: 392.0, dur: 0.72, bass: 196.0 }, // G4 + G3
  { freq: 493.88, dur: 0.72 }, // B4
  { freq: 587.33, dur: 0.72 }, // D5
  { freq: 659.25, dur: 1.44 }, // E5
  { freq: 523.25, dur: 0.72 }, // C5

  // Bar 3: Em7 -> Am7
  { freq: 329.63, dur: 0.72, bass: 164.81 }, // E4 + E3
  { freq: 493.88, dur: 0.72 }, // B4
  { freq: 587.33, dur: 0.72 }, // D5
  { freq: 523.25, dur: 1.44, bass: 220.0 }, // C5 + A3
  { freq: 440.0, dur: 0.72 }, // A4

  // Bar 4: Dm7 -> G7 -> Cmaj7
  { freq: 349.23, dur: 0.72, bass: 146.83 }, // F4 + D3
  { freq: 440.0, dur: 0.72 }, // A4
  { freq: 523.25, dur: 0.72 }, // C5
  { freq: 493.88, dur: 1.44, bass: 196.0 }, // B4 + G3
  { freq: 392.0, dur: 0.72 }, // G4

  // Bar 5: Cmaj7 resolution
  { freq: 523.25, dur: 1.44, bass: 130.81 }, // C5 + C3
  { freq: 659.25, dur: 0.72 }, // E5
  { freq: 587.33, dur: 0.72 }, // D5
  { freq: 523.25, dur: 1.44 }, // C5
];

class RomanticAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicBus = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.stepIndex = 0;
    this.timerId = null;
    this.baseVolume = 0.22;
  }

  ensureContext() {
    if (typeof window === 'undefined') return false;
    if (this.ctx) return true;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = this.isMuted ? 0 : this.baseVolume;
    masterGain.connect(ctx.destination);

    // Warm low-pass filter to keep tones silky and intimate
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1750;
    filter.Q.value = 0.7;

    // Subtle stereo-like delay tail for dreamy ambience
    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.34;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.24;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.28;

    filter.connect(masterGain);
    filter.connect(delay);
    delay.connect(delayFeedback);
    delayFeedback.connect(delay);
    delay.connect(delayWet);
    delayWet.connect(masterGain);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.musicBus = filter;
    return true;
  }

  playTone(freq, durationSec, volume = 0.26, type = 'sine') {
    if (!this.ctx || !this.musicBus) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Soft octave harmonic shimmer
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);
    overtoneGain.gain.setValueAtTime(0.06, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 1.45);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.musicBus);

    osc.start(now);
    overtone.start(now);

    const stopAt = now + durationSec * 1.55;
    osc.stop(stopAt);
    overtone.stop(stopAt);
  }

  scheduleNextNote() {
    if (!this.isPlaying || !this.ctx) return;

    const step = MELODY_SEQUENCE[this.stepIndex];
    this.playTone(step.freq, step.dur, 0.26, 'sine');

    if (step.bass) {
      this.playTone(step.bass, step.dur * 2.1, 0.16, 'triangle');
    }

    this.stepIndex = (this.stepIndex + 1) % MELODY_SEQUENCE.length;

    this.timerId = window.setTimeout(() => {
      this.scheduleNextNote();
    }, step.dur * 1000);
  }

  async start() {
    if (!this.ensureContext()) return false;

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    if (this.isPlaying) return true;

    this.isPlaying = true;
    this.applyVolume();
    this.scheduleNextNote();
    return true;
  }

  pause() {
    this.isPlaying = false;
    if (this.timerId) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  applyVolume() {
    if (!this.ctx || !this.masterGain) return;
    const target = this.isMuted ? 0.0001 : this.baseVolume;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.06);
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    this.applyVolume();
  }

  destroy() {
    this.pause();
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close().catch(() => {});
    }
    this.ctx = null;
    this.masterGain = null;
    this.musicBus = null;
  }
}

export const romanticAudio = new RomanticAudioEngine();
