import { SoundscapeType } from '../types';

/**
 * Lightweight Web Audio API soundscape generator so Play/Pause/Volume/Track switches
 * produce genuine, gentle, study-friendly audio with zero external MP3 dependencies.
 */
class StudyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private intervalId: number | null = null;
  private currentType: SoundscapeType | null = null;
  private volume = 0.65;
  private playing = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private clearNodes() {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeNodes = [];
  }

  private createPinkNoise(ctx: AudioContext, cutoffHz: number, gainLevel: number) {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoffHz;

    const gain = ctx.createGain();
    gain.gain.value = gainLevel;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);
    source.start();
    this.activeNodes.push(source, filter, gain);
  }

  private triggerSoftChord(ctx: AudioContext, freqs: number[], durationSec: number, gainPeak: number, wave: OscillatorType = 'triangle') {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 720;
    filter.connect(this.masterGain);

    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = wave;
      osc.frequency.value = f;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(gainPeak / freqs.length, now + 0.35);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      osc.connect(env);
      env.connect(filter);
      osc.start(now);
      osc.stop(now + durationSec + 0.05);
    }
  }

  public start(type: SoundscapeType, volume: number) {
    this.volume = volume;
    if (this.playing && this.currentType === type) {
      this.setVolume(volume);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.clearNodes();
    this.currentType = type;
    this.playing = true;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(this.volume * 0.35, now + 0.35);

    if (type === 'lofi') {
      this.createPinkNoise(ctx, 520, 0.22);
      const chords = [
        [220.0, 261.63, 329.63, 392.0], // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 392.0], // G6
        [164.81, 196.0, 246.94, 293.66], // Em7
      ];
      let step = 0;
      this.triggerSoftChord(ctx, chords[step % chords.length], 3.4, 0.32, 'triangle');
      this.intervalId = window.setInterval(() => {
        step += 1;
        this.triggerSoftChord(ctx, chords[step % chords.length], 3.4, 0.32, 'triangle');
      }, 3200);
    } else if (type === 'ambient') {
      const baseFreqs = [130.81, 196.0, 246.94, 329.63];
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.connect(this.masterGain);

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.08;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      this.activeNodes.push(lfo, lfoGain, filter);

      for (const f of baseFreqs) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        g.gain.value = 0.09;
        osc.connect(g);
        g.connect(filter);
        osc.start();
        this.activeNodes.push(osc, g);
      }
      this.createPinkNoise(ctx, 300, 0.12);
    } else if (type === 'binaural') {
      // 10 Hz Alpha binaural carrier (200 Hz L, 210 Hz R)
      const leftOsc = ctx.createOscillator();
      const rightOsc = ctx.createOscillator();
      leftOsc.type = 'sine';
      rightOsc.type = 'sine';
      leftOsc.frequency.value = 200;
      rightOsc.frequency.value = 210;

      const leftPan = ctx.createStereoPanner();
      const rightPan = ctx.createStereoPanner();
      leftPan.pan.value = -0.8;
      rightPan.pan.value = 0.8;

      const g = ctx.createGain();
      g.gain.value = 0.14;

      leftOsc.connect(leftPan);
      rightOsc.connect(rightPan);
      leftPan.connect(g);
      rightPan.connect(g);
      g.connect(this.masterGain);

      leftOsc.start();
      rightOsc.start();
      this.activeNodes.push(leftOsc, rightOsc, leftPan, rightPan, g);
      this.createPinkNoise(ctx, 260, 0.14);
    } else if (type === 'classical') {
      const notes = [261.63, 311.13, 392.0, 466.16, 392.0, 311.13, 293.66, 349.23, 440.0, 523.25];
      let idx = 0;
      this.triggerSoftChord(ctx, [notes[0], notes[0] * 0.5], 2.2, 0.25, 'sine');
      this.intervalId = window.setInterval(() => {
        idx = (idx + 1) % notes.length;
        this.triggerSoftChord(ctx, [notes[idx], notes[idx] * 0.5], 2.2, 0.25, 'sine');
      }, 1350);
    } else {
      // Rain & Focus
      this.createPinkNoise(ctx, 880, 0.42);
      this.createPinkNoise(ctx, 220, 0.28);
    }
  }

  public stop() {
    this.playing = false;
    this.currentType = null;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.15);
    }
    window.setTimeout(() => {
      if (!this.playing) {
        this.clearNodes();
      }
    }, 180);
  }

  public setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.ctx && this.masterGain && this.playing) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.35, this.ctx.currentTime, 0.08);
    }
  }

  public playChime() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      env.gain.setValueAtTime(0.0001, now + i * 0.12);
      env.gain.exponentialRampToValueAtTime(0.12, now + i * 0.12 + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 0.9);
      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.95);
    });
  }
}

export const studyAudio = new StudyAudioEngine();
