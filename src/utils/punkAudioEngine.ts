import type { Track } from '../data/bandData';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
  const samples = 44100;
  const buffer = new ArrayBuffer(samples * 4);
  const curve = new Float32Array(buffer);
  const deg = Math.PI / 180;
  for (let i = 0; i < samples; ++i) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

class PunkAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private distortionNode: WaveShaperNode | null = null;
  private guitarFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private currentTrack: Track | null = null;
  private isPlaying = false;
  private currentTime = 0;
  private volume = 0.72;
  private stepIndex = 0;
  private timerId: number | null = null;
  private tickId: number | null = null;
  private lastTickAt = 0;

  private onTimeUpdate: ((time: number) => void) | null = null;
  private onEnded: (() => void) | null = null;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.75;

      this.distortionNode = this.ctx.createWaveShaper();
      this.distortionNode.curve = makeDistortionCurve(45);
      this.distortionNode.oversample = '2x';

      this.guitarFilter = this.ctx.createBiquadFilter();
      this.guitarFilter.type = 'lowpass';
      this.guitarFilter.frequency.value = 3200;
      this.guitarFilter.Q.value = 1.1;

      this.distortionNode.connect(this.guitarFilter);
      this.guitarFilter.connect(this.masterGain);

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Prebuild snare/hi-hat noise buffer
      const bufferSize = this.ctx.sampleRate * 0.4;
      this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setCallbacks(onTimeUpdate: (time: number) => void, onEnded: () => void) {
    this.onTimeUpdate = onTimeUpdate;
    this.onEnded = onEnded;
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public getFrequencyData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.isPlaying) {
      target.fill(0);
      return false;
    }
    this.analyser.getByteFrequencyData(target);
    return true;
  }

  public play(track: Track, startFrom = 0) {
    this.ensureContext();
    this.stopSchedulers();

    this.currentTrack = track;
    this.currentTime = Math.max(0, Math.min(track.durationSec, startFrom));
    this.stepIndex = Math.floor(this.currentTime * (track.bpm / 60) * 2);
    this.isPlaying = true;
    this.lastTickAt = performance.now();

    this.startSchedulers();
  }

  public pause() {
    this.isPlaying = false;
    this.stopSchedulers();
  }

  public resume() {
    if (!this.currentTrack) return;
    this.ensureContext();
    this.stopSchedulers();
    this.isPlaying = true;
    this.lastTickAt = performance.now();
    this.startSchedulers();
  }

  public seek(seconds: number) {
    if (!this.currentTrack) return;
    this.currentTime = Math.max(0, Math.min(this.currentTrack.durationSec, seconds));
    this.stepIndex = Math.floor(this.currentTime * (this.currentTrack.bpm / 60) * 2);
    this.onTimeUpdate?.(this.currentTime);
  }

  private stopSchedulers() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.tickId !== null) {
      window.clearInterval(this.tickId);
      this.tickId = null;
    }
  }

  private startSchedulers() {
    if (!this.currentTrack) return;
    const eighthNoteMs = (60 / this.currentTrack.bpm / 2) * 1000;

    // Trigger first step right away
    this.triggerStep();

    this.timerId = window.setInterval(() => {
      if (!this.isPlaying || !this.currentTrack) return;
      this.triggerStep();
    }, eighthNoteMs);

    this.tickId = window.setInterval(() => {
      if (!this.isPlaying || !this.currentTrack) return;
      const now = performance.now();
      const delta = (now - this.lastTickAt) / 1000;
      this.lastTickAt = now;
      this.currentTime += delta;

      if (this.currentTime >= this.currentTrack.durationSec) {
        this.currentTime = this.currentTrack.durationSec;
        this.onTimeUpdate?.(this.currentTime);
        this.pause();
        this.onEnded?.();
        return;
      }

      this.onTimeUpdate?.(this.currentTime);
    }, 100);
  }

  private triggerStep() {
    if (!this.ctx || !this.masterGain || !this.distortionNode || !this.currentTrack) return;
    const now = this.ctx.currentTime;
    const stepDuration = 60 / this.currentTrack.bpm / 2;

    const barStep = this.stepIndex % 8;
    const chordIdx = Math.floor(this.stepIndex / 8) % this.currentTrack.chordProgression.length;
    const rootMidi = this.currentTrack.chordProgression[chordIdx];

    // 1. Punk Power Chord Guitar (Root + Fifth + Octave) on distorted bus
    const isAccent = barStep === 0 || barStep === 3 || barStep === 6;
    const guitarGainVal = isAccent ? 0.16 : 0.095;
    this.playGuitarPowerChord(now, rootMidi, stepDuration * 0.92, guitarGainVal);

    // 2. Driving 8th-Note Bass
    this.playBassNote(now, rootMidi - 12, stepDuration * 0.9);

    // 3. Lead punk riff on alternating bars
    if (Math.floor(this.stepIndex / 16) % 2 === 1) {
      const riffOffset = this.currentTrack.leadRiff[barStep % this.currentTrack.leadRiff.length];
      this.playLeadNote(now, rootMidi + riffOffset, stepDuration * 0.78);
    }

    // 4. Punk Drum Groove: Kick on 0, 2, 4, 5 | Snare on 2, 6 | Crash/Hi-hat on every 8th
    if (barStep === 0 || barStep === 4 || barStep === 5) {
      this.playKick(now);
    }
    if (barStep === 2 || barStep === 6) {
      this.playSnare(now);
    }
    this.playHiHat(now, barStep === 0 && chordIdx === 0);

    this.stepIndex += 1;
  }

  private playGuitarPowerChord(time: number, rootMidi: number, dur: number, gainPeak: number) {
    if (!this.ctx || !this.distortionNode) return;
    const freqs = [midiToFreq(rootMidi), midiToFreq(rootMidi + 7), midiToFreq(rootMidi + 12)];
    const chordGain = this.ctx.createGain();
    chordGain.gain.setValueAtTime(0.001, time);
    chordGain.gain.exponentialRampToValueAtTime(gainPeak, time + 0.01);
    chordGain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    chordGain.connect(this.distortionNode);

    freqs.forEach((freq) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc.connect(chordGain);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    });
  }

  private playLeadNote(time: number, midi: number, dur: number) {
    if (!this.ctx || !this.distortionNode) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.exponentialRampToValueAtTime(0.06, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(gain);
    gain.connect(this.distortionNode);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private playBassNote(time: number, midi: number, dur: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.exponentialRampToValueAtTime(0.28, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private playKick(time: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);

    gain.gain.setValueAtTime(0.45, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.15);
  }

  private playSnare(time: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, time);
    filter.Q.value = 0.8;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.32, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + 0.14);

    // Snare body punch
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(195, time);
    osc.frequency.exponentialRampToValueAtTime(110, time + 0.06);
    oscGain.gain.setValueAtTime(0.2, time);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.08);
  }

  private playHiHat(time: number, isCrash: boolean) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(isCrash ? 4500 : 7200, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(isCrash ? 0.14 : 0.07, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + (isCrash ? 0.25 : 0.05));

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + (isCrash ? 0.26 : 0.06));
  }

  public destroy() {
    this.stopSchedulers();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const punkAudioEngine = new PunkAudioEngine();
