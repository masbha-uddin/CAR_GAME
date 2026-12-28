// Procedural Web Audio Synthesizer for Apex Moto
// Synthesizes a 6-gear motorcycle engine, nitro jet, wind rush, near-miss whoosh,
// collisions, offroad rumble, countdown tones, and lap/finish fanfares.

class MotoAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.unlocked = false;

    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineSub = null;
    this.engineFilter = null;
    this.engineGain = null;

    this.windFilter = null;
    this.windGain = null;

    this.nitroFilter = null;
    this.nitroGain = null;

    this.lastGear = 1;
    this.noiseBuffer = null;
  }

  init() {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.42;
    this.master.connect(this.ctx.destination);

    // Reusable white noise buffer (2s)
    const sampleRate = this.ctx.sampleRate;
    const len = sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Engine synth (sportbike harmonic growl)
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 320;
    this.engineFilter.Q.value = 4.2;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;

    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = 'sawtooth';
    this.engineOsc1.frequency.value = 68;

    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = 'triangle';
    this.engineOsc2.frequency.value = 136;

    this.engineSub = this.ctx.createOscillator();
    this.engineSub.type = 'square';
    this.engineSub.frequency.value = 34;
    const subGain = this.ctx.createGain();
    subGain.gain.value = 0.28;

    this.engineOsc1.connect(this.engineFilter);
    this.engineOsc2.connect(this.engineFilter);
    this.engineSub.connect(subGain);
    subGain.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.master);

    this.engineOsc1.start();
    this.engineOsc2.start();
    this.engineSub.start();

    // Wind noise loop
    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = this.noiseBuffer;
    windSrc.loop = true;
    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 400;
    this.windFilter.Q.value = 0.9;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0;
    windSrc.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.master);
    windSrc.start();

    // Nitro jet loop
    const nitroSrc = this.ctx.createBufferSource();
    nitroSrc.buffer = this.noiseBuffer;
    nitroSrc.loop = true;
    this.nitroFilter = this.ctx.createBiquadFilter();
    this.nitroFilter.type = 'bandpass';
    this.nitroFilter.frequency.value = 950;
    this.nitroFilter.Q.value = 1.6;
    this.nitroGain = this.ctx.createGain();
    this.nitroGain.gain.value = 0;
    nitroSrc.connect(this.nitroFilter);
    this.nitroFilter.connect(this.nitroGain);
    this.nitroGain.connect(this.master);
    nitroSrc.start();

    this.unlocked = true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.04);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  updateEngine(speedRatio, gear, throttle, nitroActive, offRoad, active) {
    if (!this.unlocked || !this.ctx) return;
    const now = this.ctx.currentTime;

    if (!active) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      this.windGain.gain.setTargetAtTime(0, now, 0.08);
      this.nitroGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }

    // RPM curve per gear (6 simulated gears)
    const clamped = Math.max(0, Math.min(1.35, speedRatio));
    const gearMin = (gear - 1) / 6;
    const gearMax = gear / 6;
    let rpmNorm = (clamped - gearMin) / Math.max(0.12, gearMax - gearMin + 0.04);
    rpmNorm = Math.max(0.12, Math.min(1.22, rpmNorm));

    if (gear !== this.lastGear && speedRatio > 0.08) {
      this.playShiftBlip(gear > this.lastGear);
      this.lastGear = gear;
    }

    const baseFreq = 58 + rpmNorm * 145 + (nitroActive ? 34 : 0) + (throttle ? 12 : 0);
    this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.04);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.99, now, 0.04);
    this.engineSub.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.04);

    const cutoff = 260 + rpmNorm * 950 + (throttle ? 480 : 0) + (nitroActive ? 650 : 0);
    this.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.05);

    const engVol = 0.08 + clamped * 0.14 + (throttle ? 0.05 : 0);
    this.engineGain.gain.setTargetAtTime(engVol, now, 0.05);

    // Wind / offroad rumble
    this.windFilter.frequency.setTargetAtTime(offRoad ? 190 + clamped * 220 : 350 + clamped * 900, now, 0.06);
    const windVol = Math.max(0, clamped * (offRoad ? 0.24 : 0.09));
    this.windGain.gain.setTargetAtTime(windVol, now, 0.06);

    // Nitro roar
    this.nitroFilter.frequency.setTargetAtTime(780 + Math.random() * 140 + clamped * 400, now, 0.05);
    this.nitroGain.gain.setTargetAtTime(nitroActive ? 0.24 : 0, now, 0.05);
  }

  playShiftBlip(upshift) {
    if (!this.unlocked || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(upshift ? 240 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(upshift ? 115 : 310, now + 0.08);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playNearMiss(combo = 1) {
    if (!this.unlocked || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    // Doppler whoosh
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 3.2;
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(280, now + 0.24);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + 0.27);

    // Rising chime scaled by combo
    const chime = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    chime.type = 'sine';
    const note = 520 * Math.pow(1.06, Math.min(10, combo));
    chime.frequency.setValueAtTime(note, now);
    chime.frequency.exponentialRampToValueAtTime(note * 1.25, now + 0.14);
    cg.gain.setValueAtTime(0.11, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    chime.connect(cg);
    cg.connect(this.master);
    chime.start(now);
    chime.stop(now + 0.19);
  }

  playCoin(streak = 0) {
    if (!this.unlocked || this.muted) return;
    const now = this.ctx.currentTime;
    const base = 980 * Math.pow(1.045, Math.min(10, streak));

    const osc1 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(base, now);
    osc1.frequency.setValueAtTime(base * 1.33, now + 0.055);
    g1.gain.setValueAtTime(0.15, now);
    g1.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc1.connect(g1);
    g1.connect(this.master);
    osc1.start(now);
    osc1.stop(now + 0.24);
  }

  playBoostPad() {
    if (!this.unlocked || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.28);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1800;
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(f);
    f.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  playCrash(severity = 1) {
    if (!this.unlocked || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(1400 * severity, now);
    f.frequency.exponentialRampToValueAtTime(140, now + 0.35);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.45, 0.26 * severity), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + 0.4);

    // Metallic thump
    const thump = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(120, now);
    thump.frequency.exponentialRampToValueAtTime(36, now + 0.22);
    tg.gain.setValueAtTime(0.32 * Math.min(1, severity), now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    thump.connect(tg);
    tg.connect(this.master);
    thump.start(now);
    thump.stop(now + 0.26);
  }

  playCountdown(go = false) {
    if (!this.unlocked || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = go ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(go ? 880 : 440, now);
    if (go) {
      osc.frequency.exponentialRampToValueAtTime(1046, now + 0.28);
    }
    g.gain.setValueAtTime(go ? 0.16 : 0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (go ? 0.42 : 0.2));
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + (go ? 0.44 : 0.22));
  }

  playLap(finalLap = false) {
    if (!this.unlocked || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = finalLap ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.085;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  playFinish(won = true) {
    if (!this.unlocked || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = won
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
      : [392.0, 349.23, 329.63, 261.63];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.1;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }
}

window.MotoAudio = MotoAudio;
