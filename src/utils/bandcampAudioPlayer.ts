import type { Track } from '../data/bandData';
import { punkAudioEngine } from './punkAudioEngine';

class BandcampAudioPlayer {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private sourceConnected = false;

  private usingFallback = false;
  private currentTrack: Track | null = null;
  private volume = 0.72;

  private onTimeUpdate: ((time: number, duration?: number) => void) | null = null;
  private onEnded: (() => void) | null = null;
  private onLoadingChange: ((loading: boolean) => void) | null = null;

  private ensureAudioElement() {
    if (this.audio) return this.audio;

    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = this.volume;

    audio.addEventListener('timeupdate', () => {
      if (this.usingFallback) return;
      const dur =
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : undefined;
      this.onTimeUpdate?.(audio.currentTime, dur);
    });

    audio.addEventListener('waiting', () => {
      if (!this.usingFallback) this.onLoadingChange?.(true);
    });

    audio.addEventListener('canplay', () => {
      if (!this.usingFallback) this.onLoadingChange?.(false);
    });

    audio.addEventListener('playing', () => {
      if (!this.usingFallback) this.onLoadingChange?.(false);
    });

    audio.addEventListener('ended', () => {
      if (this.usingFallback) return;
      this.onEnded?.();
    });

    audio.addEventListener('error', () => {
      if (!this.currentTrack || this.usingFallback) return;
      this.usingFallback = true;
      this.onLoadingChange?.(false);
      punkAudioEngine.setVolume(this.volume);
      punkAudioEngine.setCallbacks(
        (t) => this.onTimeUpdate?.(t),
        () => this.onEnded?.()
      );
      punkAudioEngine.play(this.currentTrack, 0);
    });

    this.audio = audio;
    return audio;
  }

  private ensureAnalyser() {
    if (!this.audio || this.sourceConnected) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (!this.analyser) {
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64;
        this.analyser.smoothingTimeConstant = 0.78;
      }
      const source = this.ctx.createMediaElementSource(this.audio);
      source.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      this.sourceConnected = true;
    } catch {
      // If MediaElementSource is unavailable, audio still plays normally
    }
  }

  public setCallbacks(
    onTimeUpdate: (time: number, duration?: number) => void,
    onEnded: () => void,
    onLoadingChange: (loading: boolean) => void
  ) {
    this.onTimeUpdate = onTimeUpdate;
    this.onEnded = onEnded;
    this.onLoadingChange = onLoadingChange;
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.audio) {
      this.audio.volume = this.volume;
    }
    punkAudioEngine.setVolume(this.volume);
  }

  public getFrequencyData(target: Uint8Array<ArrayBuffer>): boolean {
    if (this.usingFallback) {
      return punkAudioEngine.getFrequencyData(target);
    }
    if (!this.analyser || !this.audio || this.audio.paused) {
      target.fill(0);
      return false;
    }
    this.analyser.getByteFrequencyData(target);
    return true;
  }

  public play(track: Track, startFrom = 0) {
    this.currentTrack = track;
    this.usingFallback = false;
    punkAudioEngine.pause();

    const audio = this.ensureAudioElement();
    this.ensureAnalyser();
    if (this.ctx?.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    const targetUrl = track.audioSrc || `/api/flood/stream/${track.albumId}/${track.trackId}`;
    const isSameSource = audio.src.endsWith(targetUrl);

    this.onLoadingChange?.(true);
    if (!isSameSource) {
      audio.src = targetUrl;
    }
    if (startFrom > 0) {
      audio.currentTime = startFrom;
    } else if (isSameSource) {
      audio.currentTime = 0;
    }

    audio.play().catch(() => {
      // Fallback to built-in synth if browser blocks stream or offline
      this.usingFallback = true;
      this.onLoadingChange?.(false);
      punkAudioEngine.setVolume(this.volume);
      punkAudioEngine.setCallbacks(
        (t) => this.onTimeUpdate?.(t),
        () => this.onEnded?.()
      );
      punkAudioEngine.play(track, startFrom);
    });
  }

  public pause() {
    if (this.usingFallback) {
      punkAudioEngine.pause();
      return;
    }
    this.audio?.pause();
    this.onLoadingChange?.(false);
  }

  public resume() {
    if (this.usingFallback) {
      punkAudioEngine.resume();
      return;
    }
    if (!this.audio) return;
    if (this.ctx?.state === 'suspended') {
      void this.ctx.resume();
    }
    void this.audio.play();
  }

  public seek(seconds: number) {
    if (this.usingFallback) {
      punkAudioEngine.seek(seconds);
      return;
    }
    if (this.audio && Number.isFinite(seconds)) {
      this.audio.currentTime = Math.max(0, seconds);
    }
  }

  public destroy() {
    punkAudioEngine.destroy();
    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const bandcampAudioPlayer = new BandcampAudioPlayer();
