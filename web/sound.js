// The purr and the keyboard clicks, made on the fly with Web Audio, so no sound files ship with
// the app: a low rumbling noise pulsed about 25 times a second for the purr, and seven short
// synthesised voices for the keys. Silent unless the 声音 setting is on.
'use strict';
(() => {
  let ctx = null;        // the AudioContext, built on the first sound
  let master = null;     // everything ends up here, through a limiter
  let purrOut = null;    // the purr's own gain
  const noiseCache = new WeakMap();
  let sounding = [];     // end times of the clicks still ringing, for the polyphony cap
  const MAX_VOICES = 6;
  // Big keys sound a little lower than the letters; Enter gets a longer tail in some voices.
  const BIG = new Set(['Space', 'Enter', 'NumpadEnter', 'Backspace', 'ShiftLeft', 'ShiftRight']);
  const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16];
  const MUSICBOX_ROOT = 1047;
  const jitter = (v, amount = 0.05) => v * (1 + amount * (Math.random() * 2 - 1));

  // Lazily builds the graph; false when the browser has no Web Audio.
  function ensure() {
    if (ctx) return true;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    ctx = new Ctx();
    master = ctx.createGain();
    // A hard limiter, so a burst of keys cannot clip.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.001;
    limiter.release.value = 0.1;
    master.connect(limiter).connect(ctx.destination);
    return true;
  }

  // 0.2 s of white noise, reused by every filtered click.
  function noiseBuffer(c) {
    let buffer = noiseCache.get(c);
    if (!buffer) {
      buffer = c.createBuffer(1, Math.round(c.sampleRate * 0.2), c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noiseCache.set(c, buffer);
    }
    return buffer;
  }

  // The purr: brown noise through a low-pass, its gain swung by a 25 Hz wave.
  function startPurr() {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + (Math.random() * 2 - 1) * 0.02) / 1.02;
      data[i] = last * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 420;
    const pulse = ctx.createGain();
    pulse.gain.value = 0.55;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 25;
    const depth = ctx.createGain();
    depth.gain.value = 0.45;
    lfo.connect(depth).connect(pulse.gain);
    purrOut = ctx.createGain();
    purrOut.gain.value = 0;
    src.connect(low).connect(pulse).connect(purrOut).connect(master);
    src.start();
    lfo.start();
  }

  // A click-shaped envelope: near silence, up to the peak, then away.
  function envelope(c, dest, at, peak, dur, attack = 0.002) {
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(peak, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    gain.connect(dest);
    return gain;
  }

  // A filtered burst of noise; returns the time it finishes.
  function noiseHit(c, dest, at, { type, freq, q = 1, dur, gain, attack, sweep }) {
    const src = c.createBufferSource();
    const buffer = noiseBuffer(c);
    src.buffer = buffer;
    src.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, at);
    if (sweep) filter.frequency.exponentialRampToValueAtTime(sweep, at + dur);
    filter.Q.value = q;
    const env = envelope(c, dest, at, gain, dur, attack);
    src.connect(filter).connect(env);
    src.onended = () => env.disconnect();
    src.start(at, Math.random() * buffer.duration);
    src.stop(at + dur + 0.01);
    return at + dur;
  }

  // A pitched blip; returns the time it finishes.
  function toneHit(c, dest, at, { type = 'sine', f0, f1 = f0, dur, gain, attack }) {
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, at);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, at + dur);
    const env = envelope(c, dest, at, gain, dur, attack);
    osc.connect(env);
    osc.onended = () => env.disconnect();
    osc.start(at);
    osc.stop(at + dur + 0.01);
    return at + dur;
  }

  // One keystroke in the chosen voice; `down` is false on key-up (the typewriter and paw voices
  // use the release, the others only speak on the press). Returns the time the last part ends.
  function voice(c, dest, at, kind, code, down) {
    const big = BIG.has(code);
    const enter = code === 'Enter' || code === 'NumpadEnter';
    const pitch = big ? 0.65 : 1;
    let end = at;
    const hit = (when, fn, opts) => { end = Math.max(end, fn(c, dest, when, opts)); };

    if (kind === 'blue') {
      // A crisp clack: a bright tick with a short band under it.
      if (down) {
        hit(at, noiseHit, { type: 'highpass', freq: jitter(pitch * 4200), dur: 0.012, gain: jitter(0.5) });
        hit(at + 0.01, noiseHit, { type: 'bandpass', freq: jitter(pitch * 1300), q: 1.5, dur: big ? 0.05 : 0.03, gain: jitter(0.35) });
        if (big) hit(at + 0.03, noiseHit, { type: 'bandpass', freq: jitter(2400), q: 3, dur: 0.03, gain: 0.12 });
      } else {
        hit(at, noiseHit, { type: 'highpass', freq: jitter(pitch * 3600), dur: 0.008, gain: jitter(0.25) });
        hit(at + 0.006, noiseHit, { type: 'bandpass', freq: jitter(pitch * 1600), q: 1.5, dur: 0.02, gain: 0.12 });
      }
    } else if (kind === 'red') {
      // A soft thock: a low thump with a little body.
      if (down) {
        hit(at, noiseHit, { type: 'lowpass', freq: jitter(pitch * 900), dur: big ? 0.05 : 0.035, gain: jitter(0.4) });
        hit(at, toneHit, { f0: jitter(pitch * 230), f1: pitch * 150, dur: big ? 0.07 : 0.045, gain: jitter(0.35) });
        if (big) hit(at + 0.035, noiseHit, { type: 'bandpass', freq: jitter(1800), q: 3, dur: 0.025, gain: 0.06 });
      } else {
        hit(at, noiseHit, { type: 'lowpass', freq: jitter(pitch * 1300), dur: 0.02, gain: 0.08 });
      }
    } else if (kind === 'typewriter') {
      // A stiff mechanical clack, with a bell and a carriage return on Enter.
      if (!down) return at;
      hit(at, noiseHit, { type: 'bandpass', freq: jitter(pitch * 2500), q: 2, dur: 0.02, gain: jitter(0.9) });
      hit(at, noiseHit, { type: 'lowpass', freq: 320, dur: 0.04, gain: 0.4 });
      hit(at, toneHit, { f0: jitter(3300), dur: 0.05, gain: 0.04 });
      if (enter) {
        hit(at + 0.04, toneHit, { f0: 2100, dur: 1, gain: 0.22, attack: 0.003 });
        hit(at + 0.04, toneHit, { f0: 4200, dur: 0.5, gain: 0.06, attack: 0.003 });
        hit(at + 0.12, noiseHit, { type: 'bandpass', freq: 700, sweep: 2200, q: 4, dur: 0.35, gain: 0.18, attack: 0.05 });
      }
    } else if (kind === 'paw') {
      // A soft pad: a rounded pop rather than a click.
      if (!down) return at;
      const f = jitter(big ? 420 : 620, 0.08);
      const d = big ? 0.09 : 0.06;
      hit(at, toneHit, { f0: f, f1: f * 0.42, dur: d, gain: 0.6 });
      hit(at, noiseHit, { type: 'lowpass', freq: 1400, dur: 0.025, gain: 0.12, attack: 0.003 });
      if (enter) hit(at + 0.07, toneHit, { f0: f * 1.3, f1: f * 0.55, dur: 0.09, gain: 0.5 });
    } else if (kind === 'bubble') {
      // A rising blip; Enter blows a little run of them.
      if (!down) return at;
      const f = jitter(big ? 300 : 420, 0.1);
      const d = big ? 0.07 : 0.05;
      for (let i = 0; i < (enter ? 3 : 1); i++) {
        hit(at + i * 0.06, toneHit, { f0: f * (1 + i * 0.3), f1: f * (1 + i * 0.3) * 2.4, dur: d, gain: i ? 0.45 : 0.55, attack: 0.004 });
      }
    } else if (kind === 'musicbox') {
      // A soft bell from the pentatonic scale, with a quiet octave on top.
      if (!down) return at;
      const notes = enter ? [0, 4, 7, 12] : [PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)] - (big ? 12 : 0)];
      const dur = enter ? 0.6 : 0.35;
      notes.forEach((n, i) => {
        const f = MUSICBOX_ROOT * Math.pow(2, n / 12);
        hit(at + i * 0.07, toneHit, { f0: f, dur, gain: 0.32 });
        hit(at + i * 0.07, toneHit, { f0: f * 3, dur: dur * 0.4, gain: 0.06 });
      });
    }
    return end;
  }

  K.sound = {
    enabled: false,
    keys: 'off',
    volume: 0.6,
    voice,
    // `level` 0..1 is how hard the cat purrs; `breath` the phase of its breathing, in cycles.
    purr(level, breath) {
      if (master) master.gain.value = this.volume;
      if (!this.enabled || level <= 0.01) {
        if (purrOut) purrOut.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
        return;
      }
      if (!ensure()) return;
      if (!purrOut) startPurr();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const exhale = 0.6 + Math.max(0, Math.sin(breath * Math.PI * 2)) * 0.4;
      purrOut.gain.setTargetAtTime(level * exhale * 0.5, ctx.currentTime, 0.06);
    },
    key(code, down) {
      if (this.keys === 'off' || !ensure()) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      master.gain.value = this.volume;
      const t = ctx.currentTime;
      sounding = sounding.filter(end => end > t);
      if (sounding.length >= MAX_VOICES) return;
      const end = voice(ctx, master, t, this.keys, code, down);
      if (end > t) sounding.push(end);
    },
    get sounding() {
      return ctx ? sounding.filter(end => end > ctx.currentTime).length : 0;
    },
  };
})();
