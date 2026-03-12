/**
 * Web Audio API sound synthesis for timer UI sounds.
 * Generates click + notification sounds programmatically — no external files needed.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  // Resume if suspended (browsers require user gesture)
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// ─── Click Sound ───────────────────────────────────────────────────────────

/**
 * Soft wooden "thock" click — warm, tactile, lofi-friendly.
 */
export function playClickSound(volume = 0.5): void {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Shaped noise burst — louder at front, fast taper
    const bufferSize = Math.floor(ctx.sampleRate * 0.03);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    // Warm bandpass — gives a "thock" body instead of raw noise
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1000;
    filter.Q.value = 1.2;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(Math.min(1, volume * 2.2), now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    // Low thump underneath for body
    const thump = ctx.createOscillator();
    thump.type = "sine";
    thump.frequency.setValueAtTime(160, now);
    thump.frequency.exponentialRampToValueAtTime(55, now + 0.05);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(Math.min(1, volume * 1.8), now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    noise.connect(filter).connect(noiseGain).connect(ctx.destination);
    thump.connect(thumpGain).connect(ctx.destination);

    noise.start(now);
    noise.stop(now + 0.05);
    thump.start(now);
    thump.stop(now + 0.07);
  } catch {
    // Silently fail — audio should never break the app
  }
}

// ─── Notification Sounds ───────────────────────────────────────────────────

/** Tibetan singing bowl — warm, low resonance, perfect for lofi */
function playBowl(ctx: AudioContext, volume: number): void {
  const now = ctx.currentTime;
  const duration = 3.5;

  const partials = [
    { freq: 196, vol: 0.85 }, // G3 — fundamental
    { freq: 588, vol: 0.3 }, // G4 + tritone — bowl character
    { freq: 980, vol: 0.12 }, // B5 approx — upper ring
  ];

  for (const { freq, vol } of partials) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    // Slight natural pitch drift
    osc.frequency.linearRampToValueAtTime(freq + 1.5, now + 0.8);
    osc.frequency.linearRampToValueAtTime(freq, now + 2.5);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume * vol, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }
}

/** Lo-fi piano chord — Am7, warm triangle tones with slight detuning */
function playPiano(ctx: AudioContext, volume: number): void {
  const now = ctx.currentTime;
  const duration = 2.2;

  // Am7: A3, C4, E4, G4 — slightly detuned for lo-fi feel
  const notes = [
    { freq: 220.0, detune: -2, vol: 0.7 },
    { freq: 261.6, detune: +3, vol: 0.55 },
    { freq: 329.6, detune: -1, vol: 0.48 },
    { freq: 392.0, detune: +2, vol: 0.38 },
  ];

  // Shared low-pass for lo-fi warmth
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 3200;
  filter.Q.value = 0.6;
  filter.connect(ctx.destination);

  for (const { freq, detune, vol } of notes) {
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = freq + detune;

    // Short overtone burst on attack
    const attack = ctx.createOscillator();
    attack.type = "sawtooth";
    attack.frequency.value = (freq + detune) * 2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume * vol, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(volume * vol * 0.28, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    const attackGain = ctx.createGain();
    attackGain.gain.setValueAtTime(volume * vol * 0.12, now);
    attackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    osc.connect(gain).connect(filter);
    attack.connect(attackGain).connect(filter);

    osc.start(now);
    osc.stop(now + duration);
    attack.start(now);
    attack.stop(now + 0.07);
  }
}

/** Vinyl pop — the satisfying "click" of a record starting to spin */
function playVinyl(ctx: AudioContext, volume: number): void {
  const now = ctx.currentTime;

  // Sharp pop transient
  const popSize = Math.floor(ctx.sampleRate * 0.018);
  const popBuf = ctx.createBuffer(1, popSize, ctx.sampleRate);
  const popData = popBuf.getChannelData(0);
  for (let i = 0; i < popSize; i++) {
    popData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (popSize * 0.2));
  }

  const pop = ctx.createBufferSource();
  pop.buffer = popBuf;

  const popFilter = ctx.createBiquadFilter();
  popFilter.type = "bandpass";
  popFilter.frequency.value = 2200;
  popFilter.Q.value = 2.5;

  const popGain = ctx.createGain();
  popGain.gain.setValueAtTime(volume * 0.95, now);
  popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

  // Low-frequency thump underneath
  const thump = ctx.createOscillator();
  thump.type = "sine";
  thump.frequency.setValueAtTime(130, now);
  thump.frequency.exponentialRampToValueAtTime(42, now + 0.09);

  const thumpGain = ctx.createGain();
  thumpGain.gain.setValueAtTime(volume * 0.65, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  // Subtle crackle tail
  const crackleSize = Math.floor(ctx.sampleRate * 0.12);
  const crackleBuf = ctx.createBuffer(1, crackleSize, ctx.sampleRate);
  const crackleData = crackleBuf.getChannelData(0);
  for (let i = 0; i < crackleSize; i++) {
    crackleData[i] = Math.random() < 0.015 ? (Math.random() * 2 - 1) * 0.9 : 0;
  }

  const crackle = ctx.createBufferSource();
  crackle.buffer = crackleBuf;

  const crackleFilter = ctx.createBiquadFilter();
  crackleFilter.type = "highpass";
  crackleFilter.frequency.value = 4000;

  const crackleGain = ctx.createGain();
  crackleGain.gain.setValueAtTime(volume * 0.3, now + 0.02);
  crackleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  pop.connect(popFilter).connect(popGain).connect(ctx.destination);
  thump.connect(thumpGain).connect(ctx.destination);
  crackle.connect(crackleFilter).connect(crackleGain).connect(ctx.destination);

  pop.start(now);
  pop.stop(now + 0.06);
  thump.start(now);
  thump.stop(now + 0.1);
  crackle.start(now + 0.02);
  crackle.stop(now + 0.14);
}

/** Rain drop — soft water droplet with natural echo */
function playDrop(ctx: AudioContext, volume: number): void {
  const now = ctx.currentTime;

  // Primary drop: descending pitch
  const drop1 = ctx.createOscillator();
  drop1.type = "sine";
  drop1.frequency.setValueAtTime(1350, now);
  drop1.frequency.exponentialRampToValueAtTime(620, now + 0.13);

  const drop1Gain = ctx.createGain();
  drop1Gain.gain.setValueAtTime(volume * 0.88, now);
  drop1Gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

  // Echo drop — softer, later
  const drop2 = ctx.createOscillator();
  drop2.type = "sine";
  drop2.frequency.setValueAtTime(980, now + 0.18);
  drop2.frequency.exponentialRampToValueAtTime(450, now + 0.3);

  const drop2Gain = ctx.createGain();
  drop2Gain.gain.setValueAtTime(0, now);
  drop2Gain.gain.setValueAtTime(volume * 0.38, now + 0.18);
  drop2Gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);

  // Tiny surface splash noise
  const splashSize = Math.floor(ctx.sampleRate * 0.006);
  const splashBuf = ctx.createBuffer(1, splashSize, ctx.sampleRate);
  const splashData = splashBuf.getChannelData(0);
  for (let i = 0; i < splashSize; i++) {
    splashData[i] = (Math.random() * 2 - 1) * (1 - i / splashSize);
  }
  const splash = ctx.createBufferSource();
  splash.buffer = splashBuf;

  const splashGain = ctx.createGain();
  splashGain.gain.setValueAtTime(volume * 0.3, now);
  splashGain.gain.exponentialRampToValueAtTime(0.001, now + 0.01);

  drop1.connect(drop1Gain).connect(ctx.destination);
  drop2.connect(drop2Gain).connect(ctx.destination);
  splash.connect(splashGain).connect(ctx.destination);

  drop1.start(now);
  drop1.stop(now + 0.32);
  drop2.start(now + 0.18);
  drop2.stop(now + 0.46);
  splash.start(now);
  splash.stop(now + 0.01);
}

/** Wind chime — ethereal pentatonic tones, light and airy */
function playChime(ctx: AudioContext, volume: number): void {
  const now = ctx.currentTime;

  // G major pentatonic — high register
  const notes = [
    { freq: 1568, delay: 0.0, vol: 0.72 }, // G6
    { freq: 1760, delay: 0.12, vol: 0.6 }, // A6
    { freq: 2093, delay: 0.06, vol: 0.52 }, // C7
    { freq: 1976, delay: 0.22, vol: 0.48 }, // B6
    { freq: 1319, delay: 0.16, vol: 0.4 }, // E6
  ];

  for (const { freq, delay, vol } of notes) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;

    const t = now + delay;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume * vol, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.6);

    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 1.6);
  }
}

/**
 * Play a notification sound by ID using Web Audio API synthesis.
 * @param soundId - one of the NotificationSoundId values
 * @param volume  - 0–100
 */
export function playNotificationSound(soundId: string, volume: number): void {
  if (soundId === "none") return;

  try {
    const ctx = getAudioContext();
    const vol = Math.max(0, Math.min(1, volume / 100));

    switch (soundId) {
      case "bowl":
        playBowl(ctx, vol);
        break;
      case "piano":
        playPiano(ctx, vol);
        break;
      case "vinyl":
        playVinyl(ctx, vol);
        break;
      case "drop":
        playDrop(ctx, vol);
        break;
      case "chime":
        playChime(ctx, vol);
        break;
      default:
        playBowl(ctx, vol); // fallback for old saved values
    }
  } catch {
    // Silently fail
  }
}
