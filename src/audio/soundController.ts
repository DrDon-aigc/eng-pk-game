export type SoundEvent = 'correct' | 'wrong' | 'win' | 'click';

export interface SoundControllerOptions {
  muted?: boolean;
  musicEnabled?: boolean;
  volume?: number;
}

export class SoundController {
  private context: AudioContext | null = null;
  private gain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicElement: HTMLAudioElement | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicActive = false;
  private musicEnabled: boolean;
  private muted: boolean;
  private volume: number;

  constructor(options: SoundControllerOptions = {}) {
    this.muted = options.muted ?? false;
    this.musicEnabled = options.musicEnabled ?? true;
    this.volume = clampVolume(options.volume ?? 0.7);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncGain();
  }

  setVolume(volume: number): void {
    this.volume = clampVolume(volume);
    this.syncGain();
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  unlock(): void {
    const context = this.ensureContext();
    if (!context) return;
    if (context.state === 'suspended') {
      void context.resume();
    }
  }

  startMusic(): void {
    if (!this.musicEnabled || this.musicActive) return;
    this.musicActive = true;

    const musicElement = this.ensureMusicElement();
    if (musicElement) {
      musicElement.volume = 0.22;
      const playTask = musicElement.play();
      if (playTask) {
        void playTask.catch(() => {
          if (this.musicActive) {
            this.startFallbackMusic();
          }
        });
      }
      return;
    }

    this.startFallbackMusic();
  }

  stopMusic(): void {
    this.musicActive = false;
    if (this.musicElement) {
      this.musicElement.pause();
      this.musicElement.currentTime = 0;
    }
    this.stopFallbackMusic();
  }

  play(event: SoundEvent): void {
    if (this.muted) return;

    const context = this.ensureContext();
    if (!context || !this.gain) return;
    if (context.state === 'suspended') {
      void context.resume();
    }

    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const now = context.currentTime;
    const tone = toneFor(event);

    oscillator.type = tone.type;
    oscillator.frequency.setValueAtTime(tone.frequency, now);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(tone.gain, now + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + tone.duration);
    oscillator.connect(envelope);
    envelope.connect(this.gain);
    oscillator.start(now);
    oscillator.stop(now + tone.duration + 0.02);
  }

  close(): void {
    this.stopMusic();
    void this.context?.close();
    this.context = null;
    this.gain = null;
  }

  private ensureContext(): AudioContext | null {
    if (this.context) return this.context;

    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return null;

    this.context = new AudioContextCtor();
    this.gain = this.context.createGain();
    this.gain.connect(this.context.destination);
    this.syncGain();
    return this.context;
  }

  private syncGain(): void {
    if (!this.gain) return;
    this.gain.gain.value = this.muted ? 0 : this.volume;
  }

  private ensureMusicElement(): HTMLAudioElement | null {
    if (this.musicElement) return this.musicElement;
    if (typeof Audio === 'undefined') return null;

    const musicElement = new Audio('/audio/battle-loop.ogg');
    musicElement.loop = true;
    musicElement.preload = 'auto';
    musicElement.volume = 0.22;
    this.musicElement = musicElement;
    return musicElement;
  }

  private startFallbackMusic(): void {
    if (this.musicTimer !== null) return;

    const context = this.ensureContext();
    if (!context || !this.gain) return;
    if (context.state === 'suspended') {
      void context.resume();
    }

    const musicGain = context.createGain();
    musicGain.gain.value = 0.012;
    musicGain.connect(this.gain);

    this.musicGain = musicGain;
    this.musicStep = 0;
    this.musicTimer = window.setInterval(() => this.playMusicPulse(), 760);
  }

  private stopFallbackMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.musicGain?.disconnect();
    this.musicGain = null;
  }

  private playMusicPulse(): void {
    if (!this.musicEnabled || !this.context || !this.musicGain) return;

    const notes = [196, 247, 294, 247, 220, 262, 330, 262];
    const frequency = notes[this.musicStep % notes.length];
    this.musicStep += 1;

    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    const now = this.context.currentTime;

    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(frequency, now);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(0.22, now + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    oscillator.connect(envelope);
    envelope.connect(this.musicGain);
    oscillator.start(now);
    oscillator.stop(now + 0.2);
  }
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

function toneFor(event: SoundEvent): {
  frequency: number;
  duration: number;
  gain: number;
  type: OscillatorType;
} {
  switch (event) {
    case 'correct':
      return { frequency: 660, duration: 0.12, gain: 0.7, type: 'sine' };
    case 'wrong':
      return { frequency: 180, duration: 0.16, gain: 0.55, type: 'sawtooth' };
    case 'win':
      return { frequency: 880, duration: 0.28, gain: 0.8, type: 'triangle' };
    case 'click':
      return { frequency: 420, duration: 0.06, gain: 0.4, type: 'square' };
  }
}

function clampVolume(volume: number): number {
  return Math.min(1, Math.max(0, volume));
}
