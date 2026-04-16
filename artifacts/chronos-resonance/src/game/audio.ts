
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let beatInterval: ReturnType<typeof setInterval> | null = null;
let currentBeat = 0;
const bpm = 100;
let hihatActive = false;
let performanceScore = 0;

export type BeatCallback = (beat: number) => void;
const beatCallbacks: BeatCallback[] = [];

export function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.45;
    masterGain.connect(audioCtx.destination);
  }
  return audioCtx;
}

export function getMasterGain(): GainNode {
  getAudioContext();
  return masterGain!;
}

function playOscillator(
  freq: number,
  type: OscillatorType,
  duration: number,
  gainVal: number,
  delay = 0,
) {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
  gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
  osc.connect(gain);
  gain.connect(getMasterGain());
  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration + 0.01);
}

function playNoise(duration: number, gainVal: number, delay = 0, hpFreq = 0) {
  const ctx = getAudioContext();
  const bufferSize = Math.ceil(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
  if (hpFreq > 0) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = hpFreq;
    source.connect(filter);
    filter.connect(gain);
  } else {
    source.connect(gain);
  }
  gain.connect(getMasterGain());
  source.start(ctx.currentTime + delay);
}

export function playJump() {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(260, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + 0.1);
  gain.gain.setValueAtTime(0.25, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
  osc.connect(gain);
  gain.connect(getMasterGain());
  osc.start();
  osc.stop(ctx.currentTime + 0.22);
}

export function playFootstep() {
  const ctx = getAudioContext();
  const bufferSize = Math.ceil(ctx.sampleRate * 0.04);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 800;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(getMasterGain());
  source.start();
}

export function playDash() {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(800, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.12);
  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
  osc.connect(gain);
  gain.connect(getMasterGain());
  osc.start();
  osc.stop(ctx.currentTime + 0.18);
  playNoise(0.06, 0.15, 0, 3000);
}

export function playKickAttack(onBeat: boolean) {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(onBeat ? 660 : 330, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.1);
  gain.gain.setValueAtTime(0.35, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
  osc.connect(gain);
  gain.connect(getMasterGain());
  osc.start();
  osc.stop(ctx.currentTime + 0.15);
  playNoise(0.06, 0.25);
  if (onBeat) {
    playOscillator(1047, 'sine', 0.1, 0.12, 0.05);
    playOscillator(1319, 'sine', 0.1, 0.08, 0.08);
  }
}

export function playHit() {
  playOscillator(90, 'sawtooth', 0.25, 0.45);
  playNoise(0.08, 0.25);
}

export function playEnemyDeath() {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(600, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.35);
  gain.gain.setValueAtTime(0.35, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
  osc.connect(gain);
  gain.connect(getMasterGain());
  osc.start();
  osc.stop(ctx.currentTime + 0.4);
  playNoise(0.15, 0.18, 0.04);
}

export function playShardCollect() {
  [1047, 1319, 1568].forEach((freq, i) => {
    playOscillator(freq, 'sine', 0.18, 0.18, i * 0.05);
  });
}

export function playFlowStart() {
  [392, 523, 659, 784, 1047].forEach((freq, i) => {
    playOscillator(freq, 'sine', 0.6, 0.22, i * 0.05);
  });
}

export function playGameOver() {
  const ctx = getAudioContext();
  [440, 349, 262, 196].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.22);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.22 + 0.3);
    osc.connect(gain);
    gain.connect(getMasterGain());
    osc.start(ctx.currentTime + i * 0.22);
    osc.stop(ctx.currentTime + i * 0.22 + 0.35);
  });
  playNoise(0.6, 0.2, 0.6);
}

export function playLevelUp() {
  [523, 659, 784, 1047, 1319].forEach((freq, i) => {
    playOscillator(freq, 'sine', 0.4, 0.28, i * 0.07);
  });
}

const CHORD_PROGRESSIONS: number[][] = [
  [0, 4, 7],
  [5, 9, 12],
  [3, 7, 10],
  [7, 11, 14],
];

function playPad(time: number, chordIdx: number, octave: number, dur: number, vol: number) {
  const ctx = getAudioContext();
  const baseFreq = 110 * Math.pow(2, octave);
  const chord = CHORD_PROGRESSIONS[chordIdx % CHORD_PROGRESSIONS.length];
  for (const semi of chord) {
    const freq = baseFreq * Math.pow(2, semi / 12);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.2);
    gain.gain.setValueAtTime(vol, time + dur - 0.25);
    gain.gain.linearRampToValueAtTime(0.001, time + dur);
    osc.connect(gain);
    gain.connect(getMasterGain());
    osc.start(time);
    osc.stop(time + dur + 0.05);
  }
}

function playArpNote(time: number, freq: number) {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.08, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
  osc.connect(gain);
  gain.connect(getMasterGain());
  osc.start(time);
  osc.stop(time + 0.18);
}

function playDrumKick(time: number) {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(120, time);
  osc.frequency.exponentialRampToValueAtTime(35, time + 0.12);
  gain.gain.setValueAtTime(0.55, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
  osc.connect(gain);
  gain.connect(getMasterGain());
  osc.start(time);
  osc.stop(time + 0.22);
}

function playDrumSnare(time: number) {
  const ctx = getAudioContext();
  const bufferSize = Math.ceil(ctx.sampleRate * 0.09);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.25, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
  src.connect(gain);
  gain.connect(getMasterGain());
  src.start(time);
}

function playHihatBeat(time: number) {
  if (!hihatActive) return;
  const ctx = getAudioContext();
  const bufferSize = Math.ceil(ctx.sampleRate * 0.03);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 9000;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.1, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(getMasterGain());
  src.start(time);
}

const ARP_NOTES_HZ = [
  261.63, 329.63, 392.00, 523.25,
  349.23, 440.00, 523.25, 659.25,
  220.00, 277.18, 329.63, 415.30,
  293.66, 369.99, 440.00, 554.37,
];

export function startBeatClock() {
  const ctx = getAudioContext();
  if (ctx.state === 'suspended') ctx.resume();

  let beatCount = 0;
  const beatDuration = 60 / bpm;
  let nextBeatTime = ctx.currentTime + 0.01;
  let chordPhase = 0;

  function scheduleBeat() {
    while (nextBeatTime < ctx.currentTime + 0.15) {
      const beat = beatCount % 16;

      if (beat === 0 || beat === 8) playDrumKick(nextBeatTime);
      if (beat === 4 || beat === 12) playDrumSnare(nextBeatTime);
      playHihatBeat(nextBeatTime);

      if (beat === 0) {
        playPad(nextBeatTime, chordPhase, 0, beatDuration * 4, 0.06);
        playPad(nextBeatTime, chordPhase, 1, beatDuration * 4, 0.04);
      }
      if (beat === 4) {
        playPad(nextBeatTime, (chordPhase + 1) % 4, 0, beatDuration * 4, 0.05);
      }
      if (beat === 8) {
        playPad(nextBeatTime, (chordPhase + 2) % 4, 0, beatDuration * 4, 0.06);
      }
      if (beat === 12) {
        playPad(nextBeatTime, (chordPhase + 3) % 4, 0, beatDuration * 4, 0.05);
        chordPhase = (chordPhase + 1) % 4;
      }

      const arpNote = ARP_NOTES_HZ[beat];
      if (beat % 2 === 0 && arpNote) {
        playArpNote(nextBeatTime, arpNote);
        if (beat % 4 === 0) playArpNote(nextBeatTime + beatDuration * 0.5, arpNote * 2);
      }

      beatCallbacks.forEach((cb) => {
        setTimeout(() => cb(beat), Math.max(0, (nextBeatTime - ctx.currentTime) * 1000));
      });

      beatCount++;
      nextBeatTime += beatDuration / 4;
    }
  }

  const intervalId = setInterval(scheduleBeat, 25);
  return () => clearInterval(intervalId);
}

export function onBeat(cb: BeatCallback) {
  beatCallbacks.push(cb);
  return () => {
    const idx = beatCallbacks.indexOf(cb);
    if (idx !== -1) beatCallbacks.splice(idx, 1);
  };
}

export function setHihatActive(active: boolean) { hihatActive = active; }
export function updatePerformance(score: number) { performanceScore = score; hihatActive = score > 10; }
export function getCurrentBpm(): number { return bpm; }
export function getBeatDuration(): number { return 60 / bpm * 1000; }
