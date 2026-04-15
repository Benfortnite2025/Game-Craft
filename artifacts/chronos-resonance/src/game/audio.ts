
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let beatInterval: ReturnType<typeof setInterval> | null = null;
let currentBeat = 0;
let bpm = 140;
let performanceScore = 0;

export type BeatCallback = (beat: number) => void;
const beatCallbacks: BeatCallback[] = [];

export function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.5;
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
  rampDown = true
) {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
  gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
  if (rampDown) {
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
  }
  osc.connect(gain);
  gain.connect(getMasterGain());
  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration + 0.01);
}

function playNoise(duration: number, gainVal: number, delay = 0) {
  const ctx = getAudioContext();
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
  source.connect(gain);
  gain.connect(getMasterGain());
  source.start(ctx.currentTime + delay);
}

export function playJump() {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(200, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);
  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
  osc.connect(gain);
  gain.connect(getMasterGain());
  osc.start();
  osc.stop(ctx.currentTime + 0.25);
}

export function playAttack(onBeat: boolean) {
  playNoise(0.05, 0.4);
  playOscillator(onBeat ? 880 : 440, 'square', 0.1, 0.2);
  if (onBeat) {
    playOscillator(1108, 'sine', 0.15, 0.15, 0.03);
    playOscillator(1318, 'sine', 0.15, 0.1, 0.06);
  }
}

export function playHit() {
  playOscillator(80, 'sawtooth', 0.3, 0.5);
  playNoise(0.1, 0.3);
}

export function playEnemyDeath() {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(800, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.4);
  gain.gain.setValueAtTime(0.4, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
  osc.connect(gain);
  gain.connect(getMasterGain());
  osc.start();
  osc.stop(ctx.currentTime + 0.45);
  playNoise(0.2, 0.2, 0.05);
}

export function playShardCollect() {
  [1047, 1319, 1568].forEach((freq, i) => {
    playOscillator(freq, 'sine', 0.2, 0.2, i * 0.04);
  });
}

export function playFlowStart() {
  [523, 659, 784, 1047].forEach((freq, i) => {
    playOscillator(freq, 'sine', 0.5, 0.25, i * 0.06);
  });
}

let kickNode: OscillatorNode | null = null;
let bassNode: OscillatorNode | null = null;
let hihatActive = false;

function playKick(time: number) {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(30, time + 0.15);
  gain.gain.setValueAtTime(0.8, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
  osc.connect(gain);
  gain.connect(getMasterGain());
  osc.start(time);
  osc.stop(time + 0.25);
}

function playSnare(time: number) {
  const ctx = getAudioContext();
  const bufferSize = ctx.sampleRate * 0.1;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.4, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
  source.connect(gain);
  gain.connect(getMasterGain());
  source.start(time);

  const osc = ctx.createOscillator();
  const oGain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = 180;
  oGain.gain.setValueAtTime(0.3, time);
  oGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
  osc.connect(oGain);
  oGain.connect(getMasterGain());
  osc.start(time);
  osc.stop(time + 0.15);
}

function playHihat(time: number) {
  if (!hihatActive) return;
  const ctx = getAudioContext();
  const bufferSize = ctx.sampleRate * 0.04;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const hpFilter = ctx.createBiquadFilter();
  hpFilter.type = 'highpass';
  hpFilter.frequency.value = 8000;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.15, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
  source.connect(hpFilter);
  hpFilter.connect(gain);
  gain.connect(getMasterGain());
  source.start(time);
}

function playBassNote(time: number, note: number, duration: number) {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  const baseFreq = 55;
  const semitones = [0, 0, 7, 0, 5, 5, 3, 0];
  const freq = baseFreq * Math.pow(2, semitones[note % 8] / 12);
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.15, time);
  gain.gain.setValueAtTime(0.08, time + duration * 0.7);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  osc.connect(gain);
  gain.connect(getMasterGain());
  osc.start(time);
  osc.stop(time + duration + 0.01);
}

export function startBeatClock() {
  const ctx = getAudioContext();
  if (ctx.state === 'suspended') ctx.resume();

  let beatCount = 0;
  const beatDuration = 60 / bpm;
  let nextBeatTime = ctx.currentTime + 0.01;

  function scheduleBeat() {
    while (nextBeatTime < ctx.currentTime + 0.1) {
      const beat = beatCount % 16;

      if (beat === 0 || beat === 4 || beat === 8 || beat === 12) playKick(nextBeatTime);
      if (beat === 4 || beat === 12) playSnare(nextBeatTime);
      playHihat(nextBeatTime);
      playBassNote(nextBeatTime, beat, beatDuration * 0.9);

      beatCallbacks.forEach((cb) => {
        setTimeout(() => cb(beat), (nextBeatTime - ctx.currentTime) * 1000);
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

export function setHihatActive(active: boolean) {
  hihatActive = active;
}

export function updatePerformance(score: number) {
  performanceScore = score;
  hihatActive = score > 10;
}

export function getCurrentBpm(): number { return bpm; }
export function getBeatDuration(): number { return 60 / bpm * 1000; }
