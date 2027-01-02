#!/usr/bin/env node
/**
 * Procedural royalty-free audio generator for NikahPlan 60s Demo Videos.
 * Pure Node.js (zero external dependencies). Generates 44.1kHz 16-bit WAV files:
 *   - click.wav, pop.wav, whoosh.wav, check.wav, chime.wav (mono UI SFX)
 *   - bgm-60s.wav (stereo warm uplifting SaaS/wedding instrumental, 60.0s)
 */

import fs from "node:fs";
import path from "node:path";

const SR = 44100;

function writeWavMono(filePath, samples) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

function writeWavStereo(filePath, left, right) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const numSamples = left.length;
  const dataSize = numSamples * 4;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22); // stereo
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < numSamples; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
  }
  fs.writeFileSync(filePath, buf);
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 4294967296) * 2 - 1;
  };
}

function makeClick() {
  const dur = 0.048;
  const n = Math.floor(SR * dur);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 145);
    out[i] =
      0.34 *
      (Math.sin(2 * Math.PI * 1180 * t) + 0.42 * Math.sin(2 * Math.PI * 2380 * t)) *
      env;
  }
  return out;
}

function makePop() {
  const dur = 0.115;
  const n = Math.floor(SR * dur);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const freq = 290 + 490 * Math.exp(-t * 36);
    phase += (2 * Math.PI * freq) / SR;
    const attack = Math.sin(Math.PI * Math.min(1, t / 0.012));
    const env = attack * Math.exp(-t * 26);
    out[i] = 0.42 * Math.sin(phase) * env;
  }
  return out;
}

function makeWhoosh() {
  const dur = 0.28;
  const n = Math.floor(SR * dur);
  const rand = seededRand(42);
  const raw = new Float32Array(n);
  for (let i = 0; i < n; i++) raw[i] = rand();

  // Simple lowpass smoothing for airy whoosh
  const out = new Float32Array(n);
  let lp = 0;
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    lp = lp * 0.92 + raw[i] * 0.08;
    const env = Math.pow(Math.sin(Math.PI * u), 1.65);
    const sweepFreq = 180 + 360 * Math.sin(Math.PI * u);
    phase += (2 * Math.PI * sweepFreq) / SR;
    out[i] = (0.72 * lp + 0.07 * Math.sin(phase)) * env;
  }
  return out;
}

function makeCheck() {
  const dur = 0.27;
  const n = Math.floor(SR * dur);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const n1 = Math.sin(2 * Math.PI * 659.25 * t) * Math.exp(-t * 22); // E5
    const t2 = t - 0.068;
    const n2 =
      t2 >= 0 ? Math.sin(2 * Math.PI * 880.0 * t2) * Math.exp(-t2 * 16) : 0; // A5
    out[i] = 0.34 * (n1 + n2);
  }
  return out;
}

function makeChime() {
  const dur = 0.68;
  const n = Math.floor(SR * dur);
  const out = new Float32Array(n);
  const freqs = [523.25, 659.25, 783.99, 987.77, 1046.5]; // Cmaj9
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let sum = 0;
    for (let k = 0; k < freqs.length; k++) {
      const tk = t - k * 0.042;
      if (tk >= 0) {
        const attack = Math.min(1, tk / 0.015);
        sum +=
          attack *
          (Math.sin(2 * Math.PI * freqs[k] * tk) +
            0.18 * Math.sin(4 * Math.PI * freqs[k] * tk)) *
          Math.exp(-tk * 5.2);
      }
    }
    out[i] = 0.14 * sum;
  }
  return out;
}

/**
 * Generates a warm, uplifting SaaS demo instrumental (F major, 104 BPM) for any target duration.
 * Soft Rhodes chord pad + delicate marimba/kalimba plucks + gentle low pulse.
 */
function makeBgm(durationSec = 80.0) {
  const n = Math.floor(SR * durationSec);
  const left = new Float32Array(n);
  const right = new Float32Array(n);

  const bpm = 104;
  const beatDur = 60 / bpm; // ~0.5769s
  const barDur = beatDur * 4; // ~2.3077s

  // Uplifting 4-bar chord loop: Fmaj7 -> Cmaj7 -> Dm7 -> Bbmaj7
  const chords = [
    { bass: 87.31, pad: [174.61, 220.0, 261.63, 329.63], arp: [349.23, 440.0, 523.25, 659.25, 523.25, 440.0, 587.33, 523.25] },
    { bass: 130.81, pad: [196.0, 246.94, 261.63, 329.63], arp: [329.63, 392.0, 523.25, 659.25, 587.33, 523.25, 493.88, 392.0] },
    { bass: 146.83, pad: [174.61, 220.0, 261.63, 293.66], arp: [293.66, 349.23, 440.0, 523.25, 659.25, 523.25, 440.0, 349.23] },
    { bass: 116.54, pad: [174.61, 220.0, 233.08, 293.66], arp: [293.66, 349.23, 440.0, 587.33, 523.25, 440.0, 349.23, 392.0] },
  ];

  const totalBars = Math.ceil(durationSec / barDur);
  const rand = seededRand(2027);

  // 1. Warm Rhodes-like chord pads & gentle bass per bar
  for (let bar = 0; bar < totalBars; bar++) {
    const chord = chords[bar % chords.length];
    const barStart = bar * barDur;
    const startIdx = Math.floor(barStart * SR);
    const endIdx = Math.min(n, Math.floor((barStart + barDur + 0.35) * SR));

    for (let i = startIdx; i < endIdx; i++) {
      const lt = i / SR - barStart;
      if (lt < 0) continue;
      // Soft attack + gentle decay tail
      const attack = Math.min(1, lt / 0.14);
      const release = lt > barDur ? Math.exp(-(lt - barDur) * 9) : 1;
      const env = attack * release * (0.65 + 0.35 * Math.exp(-lt * 0.9));

      // Warm sine + subtle 2nd harmonic
      let padL = 0;
      let padR = 0;
      for (let p = 0; p < chord.pad.length; p++) {
        const f = chord.pad[p];
        const detune = p % 2 === 0 ? 1.0012 : 0.9988;
        const toneL =
          Math.sin(2 * Math.PI * f * lt) +
          0.14 * Math.sin(4 * Math.PI * f * lt) * Math.exp(-lt * 2.5);
        const toneR =
          Math.sin(2 * Math.PI * f * detune * lt) +
          0.14 * Math.sin(4 * Math.PI * f * detune * lt) * Math.exp(-lt * 2.5);
        padL += toneL;
        padR += toneR;
      }

      // Soft bass pulse
      const bassEnv = Math.min(1, lt / 0.05) * Math.exp(-lt * 1.15) * release;
      const bassTone =
        Math.sin(2 * Math.PI * chord.bass * lt) +
        0.15 * Math.sin(4 * Math.PI * chord.bass * lt);

      left[i] += 0.036 * padL * env + 0.075 * bassTone * bassEnv;
      right[i] += 0.036 * padR * env + 0.075 * bassTone * bassEnv;
    }

    // 2. Delicate eighth-note marimba / kalimba arpeggio (creates upbeat modern SaaS momentum)
    const eighth = beatDur / 2;
    for (let step = 0; step < 8; step++) {
      // Skip occasional step for breathing groove
      if (step === 6 && bar % 2 === 0) continue;
      const noteFreq = chord.arp[step % chord.arp.length];
      const noteStart = barStart + step * eighth;
      if (noteStart >= durationSec) break;
      const noteLen = 0.42;
      const s0 = Math.floor(noteStart * SR);
      const s1 = Math.min(n, Math.floor((noteStart + noteLen) * SR));
      const pan = step % 2 === 0 ? 0.36 : 0.64; // stereo sparkle
      const vel = step === 0 || step === 4 ? 0.058 : 0.04;

      for (let i = s0; i < s1; i++) {
        const nt = i / SR - noteStart;
        const nEnv = Math.min(1, nt / 0.008) * Math.exp(-nt * 9.5);
        const wave =
          Math.sin(2 * Math.PI * noteFreq * nt) +
          0.22 * Math.sin(4 * Math.PI * noteFreq * nt) * Math.exp(-nt * 18);
        left[i] += vel * wave * nEnv * (1 - pan * 0.5);
        right[i] += vel * wave * nEnv * (0.5 + pan * 0.5);
      }
    }

    // 3. Soft organic pulse (subtle muted kick on beat 1 & 3, airy shaker on beat 2 & 4)
    if (bar >= 1 && barStart < durationSec - 2.5) {
      for (const beatOffset of [0, 2]) {
        const kStart = barStart + beatOffset * beatDur;
        const s0 = Math.floor(kStart * SR);
        const s1 = Math.min(n, s0 + Math.floor(0.11 * SR));
        let kPhase = 0;
        for (let i = s0; i < s1; i++) {
          const kt = (i - s0) / SR;
          const kFreq = 54 + 62 * Math.exp(-kt * 42);
          kPhase += (2 * Math.PI * kFreq) / SR;
          const kEnv = Math.min(1, kt / 0.004) * Math.exp(-kt * 26);
          const v = 0.072 * Math.sin(kPhase) * kEnv;
          left[i] += v;
          right[i] += v;
        }
      }
      for (const beatOffset of [1, 3]) {
        const shStart = barStart + beatOffset * beatDur;
        const s0 = Math.floor(shStart * SR);
        const s1 = Math.min(n, s0 + Math.floor(0.055 * SR));
        let prev = 0;
        for (let i = s0; i < s1; i++) {
          const st = (i - s0) / SR;
          const white = rand();
          const hp = white - prev;
          prev = white * 0.85;
          const sEnv = Math.min(1, st / 0.005) * Math.exp(-st * 65);
          const v = 0.014 * hp * sEnv;
          left[i] += v * 0.8;
          right[i] += v * 1.1;
        }
      }
    }
  }

  // 4. Master smooth fade-in (1.2s), fade-out (2.6s), and soft limiter
  const fadeInSamples = Math.floor(1.2 * SR);
  const fadeOutSamples = Math.floor(2.6 * SR);
  for (let i = 0; i < n; i++) {
    let gain = 1.0;
    if (i < fadeInSamples) gain = i / fadeInSamples;
    else if (i > n - fadeOutSamples) gain = (n - i) / fadeOutSamples;
    // Soft tanh saturation to guarantee zero harsh clipping
    left[i] = Math.tanh(left[i] * gain * 1.15) * 0.42;
    right[i] = Math.tanh(right[i] * gain * 1.15) * 0.42;
  }

  return { left, right };
}

export function generateAllAudio(outDir, durationSec = 80.0) {
  fs.mkdirSync(outDir, { recursive: true });
  writeWavMono(path.join(outDir, "click.wav"), makeClick());
  writeWavMono(path.join(outDir, "pop.wav"), makePop());
  writeWavMono(path.join(outDir, "whoosh.wav"), makeWhoosh());
  writeWavMono(path.join(outDir, "check.wav"), makeCheck());
  writeWavMono(path.join(outDir, "chime.wav"), makeChime());
  const { left, right } = makeBgm(durationSec);
  const bgmFile = path.join(outDir, "bgm.wav");
  writeWavStereo(bgmFile, left, right);
  return {
    click: path.join(outDir, "click.wav"),
    pop: path.join(outDir, "pop.wav"),
    whoosh: path.join(outDir, "whoosh.wav"),
    check: path.join(outDir, "check.wav"),
    chime: path.join(outDir, "chime.wav"),
    bgm: bgmFile,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const outDir = process.argv[2] || path.resolve("exports/videos/.tmp-audio");
  generateAllAudio(outDir);
  console.log(`[generate-demo-audio] Audio assets generated in ${outDir}`);
}
