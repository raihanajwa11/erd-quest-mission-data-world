// Zero-dependency Web Audio API engine for cheerful pastel background music & game SFX

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.musicEnabled = false;
    this.sfxEnabled = true;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.masterGain = null;
    this.musicGain = null;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.7;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.16;
      this.musicGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.16, type = 'sine', volume = 0.25, delay = 0, target = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(target || this.masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  // Cheerful cartoon adventure marimba/synth loop
  startMusic() {
    this.musicEnabled = true;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.musicTimer) return;

    // Bright C-major pentatonic / playful melody (Hz)
    const melody = [
      523.25, 659.25, 783.99, 659.25,
      880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99,
      1046.5, 880.0, 783.99, 659.25,
    ];
    const bass = [
      261.63, 0, 196.0, 0,
      220.0, 0, 196.0, 0,
      174.61, 0, 196.0, 0,
      261.63, 0, 196.0, 0,
    ];

    const tick = () => {
      if (!this.musicEnabled) return;
      const idx = this.stepIndex % melody.length;
      const note = melody[idx];
      const bNote = bass[idx];

      if (note > 0) {
        this.playTone(note, 0.24, 'triangle', 0.35, 0, this.musicGain);
      }
      if (bNote > 0) {
        this.playTone(bNote, 0.34, 'sine', 0.28, 0, this.musicGain);
      }
      this.stepIndex += 1;
    };

    tick();
    this.musicTimer = window.setInterval(tick, 290);
  }

  stopMusic() {
    this.musicEnabled = false;
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  setMusicEnabled(enabled) {
    if (enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = enabled;
  }

  playClick() {
    if (!this.sfxEnabled) return;
    this.playTone(580, 0.06, 'triangle', 0.16);
    this.playTone(760, 0.07, 'sine', 0.12, 0.03);
  }

  playPick() {
    if (!this.sfxEnabled) return;
    this.playTone(480, 0.07, 'sine', 0.18);
    this.playTone(680, 0.08, 'triangle', 0.14, 0.04);
  }

  playDrop() {
    if (!this.sfxEnabled) return;
    this.playTone(620, 0.09, 'triangle', 0.18);
    this.playTone(840, 0.1, 'sine', 0.15, 0.05);
  }

  playCorrect() {
    if (!this.sfxEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.22, 'triangle', 0.26, i * 0.075);
    });
  }

  playWrong() {
    if (!this.sfxEnabled) return;
    this.playTone(330, 0.18, 'sine', 0.22, 0);
    this.playTone(277.18, 0.24, 'sine', 0.2, 0.13);
  }

  playBonus() {
    if (!this.sfxEnabled) return;
    [659.25, 880, 1174.66, 1318.51].forEach((n, i) => {
      this.playTone(n, 0.2, 'sine', 0.22, i * 0.06);
    });
  }

  playMissionComplete() {
    if (!this.sfxEnabled) return;
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
    const times = [0, 0.09, 0.18, 0.28, 0.42, 0.52, 0.64];
    fanfare.forEach((n, i) => {
      this.playTone(n, 0.28, 'triangle', 0.28, times[i]);
    });
  }

  playVictory() {
    if (!this.sfxEnabled) return;
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 880, 1046.5, 1318.51, 1567.98];
    fanfare.forEach((n, i) => {
      this.playTone(n, 0.34, 'triangle', 0.3, i * 0.11);
    });
  }
}

export const audioEngine = new AudioEngine();
