// Pure Web Audio API synthesizer for authentic brass temple bells,
// auspicious door-opening chimes, and a soft romantic royal Indian wedding
// instrumental in Raga Bhupali / Yaman (shehnai, airy bansuri flute,
// shimmering santoor/swarmandal, warm tanpura drone & gentle Keherwa pulse).
// 100% royalty-free, zero external requests, instant offline playback,
// smooth fade-in/out, and respects browser autoplay restrictions.

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let reverbSend: GainNode | null = null;
let droneNodes: AudioNode[] = [];
let activeOscillators = new Set<AudioScheduledSourceNode>();
let phraseTimer: number | null = null;
let talaTimer: number | null = null;
let noiseBuffer: AudioBuffer | null = null;
let isMusicRunning = false;
let sessionId = 0;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const length = Math.floor(ctx.sampleRate * 1.5);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    // Soft pink-ish breath texture
    data[i] = (last + 0.04 * white) / 1.04;
    last = data[i];
    data[i] *= 2.4;
  }
  noiseBuffer = buffer;
  return buffer;
}

// Create a dreamy warm temple-courtyard stereo feedback delay / reverb network
function createCourtyardReverb(ctx: AudioContext, dest: AudioNode): GainNode {
  const send = ctx.createGain();
  send.gain.value = 0.55;

  const delayL = ctx.createDelay(1.0);
  const delayR = ctx.createDelay(1.0);
  delayL.delayTime.value = 0.29;
  delayR.delayTime.value = 0.43;

  const fbL = ctx.createGain();
  const fbR = ctx.createGain();
  fbL.gain.value = 0.36;
  fbR.gain.value = 0.33;

  const dampL = ctx.createBiquadFilter();
  const dampR = ctx.createBiquadFilter();
  dampL.type = 'lowpass';
  dampR.type = 'lowpass';
  dampL.frequency.value = 1850;
  dampR.frequency.value = 1650;

  const outL = ctx.createGain();
  const outR = ctx.createGain();
  outL.gain.value = 0.42;
  outR.gain.value = 0.42;

  send.connect(delayL);
  send.connect(delayR);

  delayL.connect(dampL);
  dampL.connect(fbL);
  fbL.connect(delayR);
  dampL.connect(outL);

  delayR.connect(dampR);
  dampR.connect(fbR);
  fbR.connect(delayL);
  dampR.connect(outR);

  outL.connect(dest);
  outR.connect(dest);

  return send;
}

export function playBellChime(pitchIndex = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const baseFreqs = [659.25, 739.99, 830.61, 587.33]; // auspicious bell harmonics
  const f = baseFreqs[pitchIndex % baseFreqs.length];

  const ratios = [1, 2.0, 2.756, 4.07];
  const gains = [0.14, 0.07, 0.045, 0.022];
  const decays = [2.6, 1.8, 1.2, 0.7];

  ratios.forEach((ratio, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = i === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(f * ratio, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gains[i], now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + decays[i]);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + decays[i] + 0.05);
  });
}

export function playTempleOpeningChime() {
  const ctx = getCtx();
  if (!ctx) return;
  playBellChime(0);
  window.setTimeout(() => playBellChime(2), 420);
  window.setTimeout(() => playBellChime(1), 980);
}

// Tonic Sa = D4 (293.66 Hz) — warm, regal royal wedding pitch
const SCALE = {
  D3: 146.83,
  A3: 220.0,
  B3: 246.94,
  Cs4: 277.18,
  D4: 293.66, // Sa
  E4: 329.63, // Re
  Fs4: 369.99, // Ga
  Gs4: 415.3, // Tivra Ma (Raga Yaman romantic color)
  A4: 440.0, // Pa
  B4: 493.88, // Dha
  Cs5: 554.37, // Ni
  D5: 587.33, // Sa'
  E5: 659.25, // Re'
  Fs5: 739.99, // Ga'
} as const;

interface MelodyNote {
  freq: number;
  dur: number; // seconds
  glideFrom?: number;
  instrument: 'shehnai' | 'bansuri';
  volume?: number;
}

// Romantic royal wedding phrases weaving expressive shehnai & airy bansuri flute
const WEDDING_PHRASES: MelodyNote[][] = [
  // Phrase 1: Serene ascending mangal shehnai opening (Raga Bhupali/Yaman)
  [
    { freq: SCALE.D4, dur: 1.5, instrument: 'shehnai', volume: 0.72 },
    { freq: SCALE.E4, dur: 1.15, glideFrom: SCALE.D4, instrument: 'shehnai', volume: 0.76 },
    { freq: SCALE.Fs4, dur: 1.85, glideFrom: SCALE.E4, instrument: 'shehnai', volume: 0.85 },
    { freq: SCALE.A4, dur: 2.35, glideFrom: SCALE.Fs4, instrument: 'shehnai', volume: 0.9 },
  ],
  // Phrase 2: Airy bansuri flute echoing tenderly
  [
    { freq: SCALE.A4, dur: 1.35, instrument: 'bansuri', volume: 0.78 },
    { freq: SCALE.B4, dur: 1.05, glideFrom: SCALE.A4, instrument: 'bansuri', volume: 0.82 },
    { freq: SCALE.A4, dur: 1.25, glideFrom: SCALE.B4, instrument: 'bansuri', volume: 0.76 },
    { freq: SCALE.Fs4, dur: 1.9, glideFrom: SCALE.A4, instrument: 'bansuri', volume: 0.72 },
    { freq: SCALE.E4, dur: 1.6, glideFrom: SCALE.Fs4, instrument: 'bansuri', volume: 0.68 },
  ],
  // Phrase 3: Royal celebratory shehnai soaring gracefully to high Sa
  [
    { freq: SCALE.Fs4, dur: 1.1, instrument: 'shehnai', volume: 0.75 },
    { freq: SCALE.Gs4, dur: 0.95, glideFrom: SCALE.Fs4, instrument: 'shehnai', volume: 0.78 },
    { freq: SCALE.A4, dur: 1.35, glideFrom: SCALE.Gs4, instrument: 'shehnai', volume: 0.86 },
    { freq: SCALE.Cs5, dur: 1.25, glideFrom: SCALE.B4, instrument: 'shehnai', volume: 0.86 },
    { freq: SCALE.D5, dur: 2.6, glideFrom: SCALE.Cs5, instrument: 'shehnai', volume: 0.92 },
  ],
  // Phrase 4: Intimate descending bansuri answer
  [
    { freq: SCALE.E5, dur: 1.2, glideFrom: SCALE.D5, instrument: 'bansuri', volume: 0.72 },
    { freq: SCALE.D5, dur: 1.1, glideFrom: SCALE.E5, instrument: 'bansuri', volume: 0.76 },
    { freq: SCALE.B4, dur: 1.3, glideFrom: SCALE.Cs5, instrument: 'bansuri', volume: 0.74 },
    { freq: SCALE.A4, dur: 1.9, glideFrom: SCALE.B4, instrument: 'bansuri', volume: 0.78 },
  ],
  // Phrase 5: Tender vow resolution returning home to Sa
  [
    { freq: SCALE.B4, dur: 1.1, instrument: 'shehnai', volume: 0.72 },
    { freq: SCALE.A4, dur: 1.05, glideFrom: SCALE.B4, instrument: 'shehnai', volume: 0.76 },
    { freq: SCALE.Fs4, dur: 1.25, glideFrom: SCALE.A4, instrument: 'shehnai', volume: 0.76 },
    { freq: SCALE.E4, dur: 1.1, glideFrom: SCALE.Fs4, instrument: 'bansuri', volume: 0.7 },
    { freq: SCALE.D4, dur: 2.8, glideFrom: SCALE.E4, instrument: 'bansuri', volume: 0.74 },
  ],
];

function trackOsc(osc: AudioScheduledSourceNode) {
  activeOscillators.add(osc);
  osc.onended = () => {
    activeOscillators.delete(osc);
  };
}

// Expressive soft royal shehnai voice (warm filtered double-reed + gentle vibrato + meend glide)
function playShehnaiNote(
  ctx: AudioContext,
  dest: AudioNode,
  send: AudioNode,
  note: MelodyNote,
  startAt: number
) {
  const { freq, dur, glideFrom, volume = 0.8 } = note;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  osc1.type = 'sawtooth';
  osc2.type = 'triangle';

  // Soft formant bandpass + warm lowpass to sound velvety & sweet (never harsh or brassy)
  const formant = ctx.createBiquadFilter();
  formant.type = 'bandpass';
  formant.frequency.setValueAtTime(Math.min(1350, freq * 2.1), startAt);
  formant.Q.setValueAtTime(1.6, startAt);

  const lpf = ctx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.setValueAtTime(1480, startAt);

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(5.1, startAt);
  lfoGain.gain.setValueAtTime(0.2, startAt);
  lfoGain.gain.linearRampToValueAtTime(freq * 0.0085, startAt + Math.min(0.42, dur * 0.35));

  const env = ctx.createGain();
  const peak = 0.145 * volume;
  env.gain.setValueAtTime(0.0001, startAt);
  env.gain.linearRampToValueAtTime(peak, startAt + 0.16);
  env.gain.setValueAtTime(peak * 0.88, startAt + dur * 0.65);
  env.gain.exponentialRampToValueAtTime(0.0001, startAt + dur + 0.28);

  if (glideFrom) {
    osc1.frequency.setValueAtTime(glideFrom, startAt);
    osc1.frequency.exponentialRampToValueAtTime(freq, startAt + Math.min(0.22, dur * 0.25));
    osc2.frequency.setValueAtTime(glideFrom * 1.003, startAt);
    osc2.frequency.exponentialRampToValueAtTime(freq * 1.003, startAt + Math.min(0.22, dur * 0.25));
  } else {
    osc1.frequency.setValueAtTime(freq, startAt);
    osc2.frequency.setValueAtTime(freq * 1.003, startAt);
  }

  lfo.connect(lfoGain);
  lfoGain.connect(osc1.frequency);
  lfoGain.connect(osc2.frequency);

  const osc2Gain = ctx.createGain();
  osc2Gain.gain.value = 0.52;

  osc1.connect(formant);
  osc2.connect(osc2Gain);
  osc2Gain.connect(formant);
  formant.connect(lpf);
  lpf.connect(env);
  env.connect(dest);
  env.connect(send);

  [osc1, osc2, lfo].forEach((o) => {
    trackOsc(o);
    o.start(startAt);
    o.stop(startAt + dur + 0.32);
  });
}

// Airy bamboo bansuri flute voice (pure sine + subtle 2nd harmonic + gentle breath air)
function playBansuriNote(
  ctx: AudioContext,
  dest: AudioNode,
  send: AudioNode,
  note: MelodyNote,
  startAt: number
) {
  const { freq, dur, glideFrom, volume = 0.78 } = note;
  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  osc.type = 'sine';
  harmonic.type = 'sine';

  const hGain = ctx.createGain();
  hGain.gain.value = 0.14;

  // Soft breath puff via bandpass-filtered noise
  const breath = ctx.createBufferSource();
  breath.buffer = getNoiseBuffer(ctx);
  breath.loop = true;
  const breathFilter = ctx.createBiquadFilter();
  breathFilter.type = 'bandpass';
  breathFilter.frequency.setValueAtTime(freq * 1.8, startAt);
  breathFilter.Q.setValueAtTime(2.6, startAt);
  const breathGain = ctx.createGain();
  breathGain.gain.setValueAtTime(0.0001, startAt);
  breathGain.gain.linearRampToValueAtTime(0.022 * volume, startAt + 0.12);
  breathGain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur * 0.72);

  // Subtle bamboo flute vibrato
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(4.6, startAt);
  lfoGain.gain.setValueAtTime(0.1, startAt);
  lfoGain.gain.linearRampToValueAtTime(freq * 0.0065, startAt + Math.min(0.45, dur * 0.38));

  const env = ctx.createGain();
  const peak = 0.195 * volume;
  env.gain.setValueAtTime(0.0001, startAt);
  env.gain.linearRampToValueAtTime(peak, startAt + 0.18);
  env.gain.setValueAtTime(peak * 0.85, startAt + dur * 0.62);
  env.gain.exponentialRampToValueAtTime(0.0001, startAt + dur + 0.34);

  if (glideFrom) {
    osc.frequency.setValueAtTime(glideFrom, startAt);
    osc.frequency.exponentialRampToValueAtTime(freq, startAt + Math.min(0.24, dur * 0.28));
    harmonic.frequency.setValueAtTime(glideFrom * 2, startAt);
    harmonic.frequency.exponentialRampToValueAtTime(freq * 2, startAt + Math.min(0.24, dur * 0.28));
  } else {
    osc.frequency.setValueAtTime(freq, startAt);
    harmonic.frequency.setValueAtTime(freq * 2, startAt);
  }

  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);
  lfoGain.connect(harmonic.frequency);

  osc.connect(env);
  harmonic.connect(hGain);
  hGain.connect(env);

  breath.connect(breathFilter);
  breathFilter.connect(breathGain);
  breathGain.connect(dest);
  breathGain.connect(send);

  env.connect(dest);
  env.connect(send);

  [osc, harmonic, lfo, breath].forEach((node) => {
    trackOsc(node);
    node.start(startAt);
    node.stop(startAt + dur + 0.38);
  });
}

// Delicate santoor / swarmandal shimmer arpeggio between romantic phrases
function playSantoorShimmer(
  ctx: AudioContext,
  dest: AudioNode,
  send: AudioNode,
  startAt: number
) {
  const chord = [SCALE.D4, SCALE.Fs4, SCALE.A4, SCALE.Cs5, SCALE.D5, SCALE.Fs5];
  chord.forEach((f, idx) => {
    const t = startAt + idx * 0.14;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, t);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2100, t);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.055, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);

    osc.connect(filter);
    filter.connect(g);
    g.connect(dest);
    g.connect(send);
    trackOsc(osc);
    osc.start(t);
    osc.stop(t + 2.3);
  });
}

// Soft muted Keherwa tabla / dholak pulse (very gentle romantic heartbeat)
function playSoftTablaStroke(
  ctx: AudioContext,
  dest: AudioNode,
  kind: 'dha' | 'ge' | 'na' | 'ti',
  at: number
) {
  if (kind === 'dha' || kind === 'ge') {
    const bass = ctx.createOscillator();
    const bGain = ctx.createGain();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(kind === 'dha' ? 112 : 98, at);
    bass.frequency.exponentialRampToValueAtTime(64, at + 0.18);
    bGain.gain.setValueAtTime(0.0001, at);
    bGain.gain.linearRampToValueAtTime(kind === 'dha' ? 0.068 : 0.044, at + 0.01);
    bGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
    bass.connect(bGain);
    bGain.connect(dest);
    trackOsc(bass);
    bass.start(at);
    bass.stop(at + 0.3);
  }
  if (kind === 'dha' || kind === 'na' || kind === 'ti') {
    const rim = ctx.createOscillator();
    const rGain = ctx.createGain();
    rim.type = 'triangle';
    const base = kind === 'ti' ? 355 : 293.66; // tuned gently to Sa (D4)
    rim.frequency.setValueAtTime(base, at);
    rim.frequency.exponentialRampToValueAtTime(base * 0.88, at + 0.07);
    rGain.gain.setValueAtTime(0.0001, at);
    rGain.gain.linearRampToValueAtTime(kind === 'ti' ? 0.022 : 0.032, at + 0.005);
    rGain.gain.exponentialRampToValueAtTime(0.0001, at + (kind === 'ti' ? 0.08 : 0.15));
    rim.connect(rGain);
    rGain.connect(dest);
    trackOsc(rim);
    rim.start(at);
    rim.stop(at + 0.18);
  }
}

export function startAmbientMusic(): boolean {
  const ctx = getCtx();
  if (!ctx) return false;
  if (isMusicRunning) return true;

  isMusicRunning = true;
  sessionId += 1;
  const mySession = sessionId;

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(0.26, now + 2.2); // smooth royal fade-in
  master.connect(ctx.destination);
  masterGain = master;

  const send = createCourtyardReverb(ctx, master);
  reverbSend = send;

  // Warm Tanpura Foundation (D3, A3, D4 with subtle shimmer LFO)
  const droneSpecs = [
    { freq: SCALE.D3, gain: 0.085, detune: -1.5 },
    { freq: SCALE.A3, gain: 0.075, detune: 1.8 },
    { freq: SCALE.D4, gain: 0.055, detune: 0.4 },
  ];

  droneNodes = droneSpecs.map((spec) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(spec.freq, now);
    osc.detune.setValueAtTime(spec.detune, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(380, now);
    filter.Q.setValueAtTime(1.1, now);
    g.gain.setValueAtTime(spec.gain, now);
    osc.connect(filter);
    filter.connect(g);
    g.connect(master);
    g.connect(send);
    trackOsc(osc);
    osc.start(now);
    return osc;
  });

  // Gentle 8-beat Keherwa romantic pulse (soft royal tempo ~76 BPM)
  const beatMs = 790;
  const talaPattern: Array<'dha' | 'ge' | 'na' | 'ti' | null> = [
    'dha',
    'ge',
    'na',
    'ti',
    null,
    'ge',
    'na',
    null,
  ];
  let beatIdx = 0;
  const tickTala = () => {
    if (!isMusicRunning || mySession !== sessionId || !masterGain) return;
    const stroke = talaPattern[beatIdx % talaPattern.length];
    if (stroke) {
      playSoftTablaStroke(ctx, masterGain, stroke, ctx.currentTime + 0.04);
    }
    beatIdx += 1;
    talaTimer = window.setTimeout(tickTala, beatMs);
  };
  talaTimer = window.setTimeout(tickTala, 1600);

  // Schedule expressive shehnai & bansuri wedding phrases seamlessly
  let phraseIdx = 0;
  const playNextPhrase = () => {
    if (!isMusicRunning || mySession !== sessionId || !masterGain || !reverbSend) return;
    const phrase = WEDDING_PHRASES[phraseIdx % WEDDING_PHRASES.length];
    let offset = 0.08;
    const baseTime = ctx.currentTime;

    phrase.forEach((note) => {
      if (note.instrument === 'shehnai') {
        playShehnaiNote(ctx, masterGain!, reverbSend!, note, baseTime + offset);
      } else {
        playBansuriNote(ctx, masterGain!, reverbSend!, note, baseTime + offset);
      }
      offset += note.dur * 0.94; // gentle legato overlap
    });

    // Occasional shimmering swarmandal/santoor cascade between phrases
    if (phraseIdx % 2 === 1) {
      playSantoorShimmer(ctx, masterGain, reverbSend, baseTime + offset - 0.35);
    }

    phraseIdx += 1;
    const pauseSec = phraseIdx % WEDDING_PHRASES.length === 0 ? 1.8 : 0.85;
    phraseTimer = window.setTimeout(playNextPhrase, (offset + pauseSec) * 1000);
  };

  phraseTimer = window.setTimeout(playNextPhrase, 450);
  return true;
}

export function stopAmbientMusic() {
  isMusicRunning = false;
  sessionId += 1;

  if (phraseTimer !== null) {
    window.clearTimeout(phraseTimer);
    phraseTimer = null;
  }
  if (talaTimer !== null) {
    window.clearTimeout(talaTimer);
    talaTimer = null;
  }

  const ctx = audioCtx;
  const oldMaster = masterGain;
  const oldSend = reverbSend;
  const oldDrones = [...droneNodes];
  const oldOscs = Array.from(activeOscillators);
  masterGain = null;
  reverbSend = null;
  droneNodes = [];
  activeOscillators.clear();

  if (ctx && oldMaster) {
    const now = ctx.currentTime;
    oldMaster.gain.cancelScheduledValues(now);
    oldMaster.gain.setValueAtTime(Math.max(0.0001, oldMaster.gain.value), now);
    oldMaster.gain.exponentialRampToValueAtTime(0.0001, now + 0.72); // smooth fade-out

    window.setTimeout(() => {
      oldOscs.forEach((node) => {
        try {
          node.stop();
          node.disconnect();
        } catch {
          // already ended
        }
      });
      oldDrones.forEach((node) => {
        try {
          node.disconnect();
        } catch {
          // ignore
        }
      });
      try {
        oldSend?.disconnect();
        oldMaster.disconnect();
      } catch {
        // ignore
      }
    }, 820);
  }
}
