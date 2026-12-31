/**
 * A LITTLE STORY — Optional, vibe-matched sound effects
 * 100% client-side. No external assets required: everything is synthesized with
 * the Web Audio API on first user gesture (respecting browser autoplay rules).
 *
 * Optional pre-rendered stems:
 *   1. Put WAV/OGG files in assets/audio/
 *   2. Add assets/audio/manifest.json, for example:
 *        {
 *          "cloud": "assets/audio/cloud-swell.wav",
 *          "chime": "assets/audio/chime.wav",
 *          "step":  "assets/audio/slide-step.wav"
 *        }
 *      Arrays of fallback URLs (e.g. [".wav", ".ogg"]) are also supported.
 *      Any missing or failed stem silently falls back to the Web Audio synth.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'little-story-sfx-muted';
  const MANIFEST_URL = 'assets/audio/manifest.json';

  // Paths can also be supplied before this script loads via window.STORY_SFX_MANIFEST.
  const DEFAULT_MANIFEST = {
    cloud: null, // ~1.4s soft airy swell
    chime: null, // warm chord / bell bloom
    step: null,  // soft paper-lift UI tick
  };

  let ctx = null;
  let master = null;
  let noiseBuffer = null;
  let manifest = Object.assign({}, DEFAULT_MANIFEST);
  let manifestChecked = false;
  const sampleCache = Object.create(null);
  const listeners = new Set();

  const reducedQuery = () =>
    window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const prefersReduced = () => !!(reducedQuery() && reducedQuery().matches);

  function readMuted() {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function writeMuted(muted) {
    try {
      localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
    } catch (e) {
      /* localStorage unavailable (private browsing / restricted context) */
    }
  }

  /** Sound is off when muted or when the visitor prefers reduced motion. */
  function isEnabled() {
    return !prefersReduced() && !readMuted();
  }

  function notify() {
    listeners.forEach((fn) => {
      try { fn(isEnabled()); } catch (e) { /* ignore listener errors */ }
    });
  }

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function setEnabled(enabled) {
    writeMuted(!enabled);
    notify();
    return isEnabled();
  }

  function toggle() {
    return setEnabled(!isEnabled());
  }

  function makeNoiseBuffer(context, seconds) {
    const length = Math.floor(context.sampleRate * seconds);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  /** Only ever called from a user gesture, so autoplay policies are respected. */
  function unlock() {
    if (!isEnabled()) return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;

    if (!ctx) {
      ctx = new Ctx();
      master = ctx.createGain();
      master.gain.value = 0.72;
      master.connect(ctx.destination);
      noiseBuffer = makeNoiseBuffer(ctx, 1.6);
      checkManifest();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function checkManifest() {
    if (manifestChecked || !window.fetch) return;
    manifestChecked = true;
    fetch(MANIFEST_URL, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data === 'object') {
          manifest = Object.assign({}, DEFAULT_MANIFEST, data, window.STORY_SFX_MANIFEST || {});
          Object.keys(sampleCache).forEach((key) => delete sampleCache[key]);
          notify();
        }
      })
      .catch(() => { /* no manifest: keep the built-in synth */ });
  }

  function getSample(cue) {
    if (cue in sampleCache) return sampleCache[cue];
    sampleCache[cue] = null; // synth fallback until a stem decodes
    const entry = manifest[cue];
    const urls = Array.isArray(entry) ? entry : entry ? [entry] : [];
    if (!urls.length || !window.fetch || !ctx) return null;

    (async () => {
      for (const url of urls) {
        try {
          const res = await fetch(url);
          if (!res.ok) continue;
          const data = await ctx.decodeAudioData(await res.arrayBuffer());
          sampleCache[cue] = data;
          break;
        } catch (e) {
          /* try the next candidate, then fall back to synth */
        }
      }
    })();
    return null;
  }

  function playBuffer(buffer, when, gainValue, rate) {
    if (!ctx || !buffer) return;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = rate || 1;
    const gain = ctx.createGain();
    gain.gain.value = gainValue;
    src.connect(gain);
    gain.connect(master);
    src.start(when);
  }

  /** Low-pass-filtered noise swell (~1.4s) that drifts left to right. */
  function playCloudNoise(context, t) {
    const src = context.createBufferSource();
    src.buffer = noiseBuffer;

    const lowpass = context.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.Q.value = 0.6;
    lowpass.frequency.setValueAtTime(240, t);
    lowpass.frequency.exponentialRampToValueAtTime(1050, t + 0.62);
    lowpass.frequency.exponentialRampToValueAtTime(320, t + 1.4);

    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.58);
    gain.gain.linearRampToValueAtTime(0.075, t + 0.92);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);

    src.connect(lowpass);
    lowpass.connect(gain);
    if (context.createStereoPanner) {
      const pan = context.createStereoPanner();
      pan.pan.setValueAtTime(-0.32, t);
      pan.pan.linearRampToValueAtTime(0.32, t + 1.4);
      gain.connect(pan);
      pan.connect(master);
    } else {
      gain.connect(master);
    }
    src.start(t);
    src.stop(t + 1.45);
  }

  /** Warm staggered chord/bell bloom (Cmaj9 voicing). */
  function playCloudChord(context, t) {
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33];
    notes.forEach((freq, i) => {
      const at = t + 0.14 + i * 0.055;
      const osc = context.createOscillator();
      osc.type = i % 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, at);

      const tone = context.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = 1600;

      const gain = context.createGain();
      const peak = 0.042 * (1 - i * 0.09);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(peak, at + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.25 - i * 0.05);

      osc.connect(tone);
      tone.connect(gain);
      gain.connect(master);
      osc.start(at);
      osc.stop(at + 1.3);
    });
  }

  function playCloudTransition() {
    const context = unlock();
    if (!context) return;
    const t = context.currentTime + 0.01;
    const cloud = getSample('cloud');
    const chime = getSample('chime');
    if (cloud) playBuffer(cloud, t, 0.45, 1);
    else playCloudNoise(context, t);
    if (chime) playBuffer(chime, t + 0.14, 0.42, 1);
    else playCloudChord(context, t);
  }

  /** Subtle soft UI tick / paper-lift for slide steps and progress jumps. */
  function playSlideStep(direction) {
    const context = unlock();
    if (!context) return;
    const t = context.currentTime + 0.005;
    const isNext = direction !== 'prev';
    const step = getSample('step');
    if (step) {
      playBuffer(step, t, 0.45, isNext ? 1 : 0.94);
      return;
    }

    const paper = context.createBufferSource();
    paper.buffer = noiseBuffer;
    const band = context.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = isNext ? 1350 : 950;
    band.Q.value = 1.1;
    const paperGain = context.createGain();
    paperGain.gain.setValueAtTime(0.0001, t);
    paperGain.gain.linearRampToValueAtTime(0.032, t + 0.012);
    paperGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    paper.connect(band);
    band.connect(paperGain);
    paperGain.connect(master);
    paper.start(t);
    paper.stop(t + 0.12);

    const osc = context.createOscillator();
    osc.type = 'sine';
    const base = isNext ? 510 : 460;
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(isNext ? base * 1.08 : base * 0.92, t + 0.085);
    const tickGain = context.createGain();
    tickGain.gain.setValueAtTime(0.0001, t);
    tickGain.gain.linearRampToValueAtTime(0.045, t + 0.006);
    tickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
    osc.connect(tickGain);
    tickGain.connect(master);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  // Gesture-only unlock: no AudioContext is created before interaction.
  ['pointerdown', 'click', 'keydown'].forEach((evt) => {
    document.addEventListener(evt, () => unlock(), { passive: true, capture: true });
  });

  const mq = reducedQuery();
  if (mq) {
    const handleChange = () => notify();
    if (mq.addEventListener) mq.addEventListener('change', handleChange);
    else if (mq.addListener) mq.addListener(handleChange);
  }

  window.STORY_SFX = {
    unlock,
    isEnabled,
    setEnabled,
    toggle,
    onChange,
    prefersReduced,
    playCloudTransition,
    playSlideStep,
  };
})();
