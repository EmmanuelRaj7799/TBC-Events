import { CONFIG } from '../config';

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  unMute: () => void;
  setVolume: (vol: number) => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    elementId: string | HTMLElement,
    options: {
      height?: string | number;
      width?: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayer }) => void;
        onStateChange?: (event: { data: number }) => void;
        onError?: (event: { data: number }) => void;
      };
    },
  ) => YTPlayer;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

class ChristmasAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private schedulerId: number | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private masterGain: GainNode | null = null;

  private ytPlayer: YTPlayer | null = null;
  private ytReady = false;
  private ytFailed = false;
  private ytInitializing = false;
  private pendingPlay = false;
  private listeners = new Set<(playing: boolean) => void>();

  subscribe(cb: (playing: boolean) => void): () => void {
    this.listeners.add(cb);
    cb(this.isPlaying);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notify(): void {
    this.listeners.forEach((cb) => cb(this.isPlaying));
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  /** Pre-initialize hidden YouTube IFrame player for instant playback on user tap */
  initYouTubePlayer(): void {
    if (
      typeof window === 'undefined' ||
      !CONFIG.youtubeMusicVideoId ||
      this.ytPlayer ||
      this.ytInitializing ||
      this.ytFailed
    ) {
      return;
    }

    this.ytInitializing = true;

    let host = document.getElementById('yt-bg-music-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'yt-bg-music-host';
      host.setAttribute('aria-hidden', 'true');
      host.style.cssText =
        'position:fixed;left:-9999px;bottom:0;width:2px;height:2px;opacity:0.001;pointer-events:none;overflow:hidden;';
      const inner = document.createElement('div');
      inner.id = 'yt-bg-music-player';
      host.appendChild(inner);
      document.body.appendChild(host);
    }

    const createPlayer = () => {
      if (!window.YT?.Player || this.ytPlayer) return;
      try {
        this.ytPlayer = new window.YT.Player('yt-bg-music-player', {
          width: '200',
          height: '200',
          videoId: CONFIG.youtubeMusicVideoId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            loop: 1,
            playlist: CONFIG.youtubeMusicVideoId,
            playsinline: 1,
            enablejsapi: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: ({ target }) => {
              this.ytReady = true;
              this.ytInitializing = false;
              target.setVolume(65);
              if (this.pendingPlay && this.isPlaying) {
                this.pendingPlay = false;
                try {
                  target.unMute();
                  target.playVideo();
                } catch {
                  this.fallbackToProcedural();
                }
              }
            },
            onStateChange: ({ data }) => {
              // 0 = ENDED -> ensure loop continues smoothly
              if (data === 0 && this.isPlaying && this.ytPlayer) {
                this.ytPlayer.playVideo();
              }
            },
            onError: () => {
              this.ytFailed = true;
              this.ytInitializing = false;
              if (this.isPlaying) {
                this.fallbackToProcedural();
              }
            },
          },
        });
      } catch {
        this.ytFailed = true;
        this.ytInitializing = false;
        if (this.isPlaying) {
          this.fallbackToProcedural();
        }
      }
    };

    if (window.YT?.Player) {
      createPlayer();
      return;
    }

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      createPlayer();
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        this.ytFailed = true;
        this.ytInitializing = false;
        if (this.isPlaying) {
          this.fallbackToProcedural();
        }
      };
      document.head.appendChild(script);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /** Soft crystalline chime + shimmer when cracking the wax seal */
  playSealChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.5];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.07);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.08 / (idx * 0.4 + 1), now + idx * 0.07 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 1.9);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 2.0);
    });
  }

  /** Soft sparkle tick on celebration actions */
  playSparkleTick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1174.66, now);
    osc.frequency.exponentialRampToValueAtTime(1567.98, now + 0.12);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  toggleMusic(): boolean {
    if (this.isPlaying) {
      this.stopMusic();
      return false;
    }
    this.startMusic();
    return true;
  }

  startMusic(): void {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.notify();

    // 1. Direct custom audio file if configured
    if (CONFIG.musicUrl) {
      try {
        if (!this.htmlAudio) {
          this.htmlAudio = new Audio(CONFIG.musicUrl);
          this.htmlAudio.loop = true;
          this.htmlAudio.volume = 0.42;
        }
        void this.htmlAudio.play();
        return;
      } catch {
        // Fallback below
      }
    }

    // 2. YouTube background music (ZiTaD6O9aJs)
    if (CONFIG.youtubeMusicVideoId && !this.ytFailed) {
      this.initYouTubePlayer();
      if (this.ytReady && this.ytPlayer) {
        try {
          this.ytPlayer.unMute();
          this.ytPlayer.setVolume(65);
          this.ytPlayer.playVideo();
          return;
        } catch {
          this.ytFailed = true;
        }
      } else {
        this.pendingPlay = true;
        return;
      }
    }

    // 3. Fallback procedural carol
    this.fallbackToProcedural();
  }

  private fallbackToProcedural(): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.schedulerId !== null) return;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 1.2);
    this.masterGain.connect(ctx.destination);

    const melody: Array<[number, number, number?]> = [
      [392.0, 1.5, 261.63],
      [440.0, 0.5],
      [392.0, 1.0],
      [329.63, 3.0],

      [392.0, 1.5, 261.63],
      [440.0, 0.5],
      [392.0, 1.0],
      [329.63, 3.0],

      [587.33, 2.0, 196.0],
      [587.33, 1.0],
      [493.88, 3.0],

      [523.25, 2.0, 261.63],
      [523.25, 1.0],
      [392.0, 3.0],

      [440.0, 2.0, 174.61],
      [440.0, 1.0],
      [523.25, 1.5],
      [493.88, 0.5],
      [440.0, 1.0],

      [392.0, 1.5, 261.63],
      [440.0, 0.5],
      [392.0, 1.0],
      [329.63, 3.0],

      [587.33, 2.0, 196.0],
      [587.33, 1.0],
      [698.46, 1.5],
      [587.33, 0.5],
      [493.88, 1.0],

      [523.25, 3.0, 261.63],
      [659.25, 3.0],
      [523.25, 1.5, 196.0],
      [392.0, 0.5],
      [329.63, 1.0],
      [392.0, 1.5],
      [349.23, 0.5],
      [293.66, 1.0],
      [261.63, 4.0],
    ];

    let step = 0;
    const beatMs = 640;

    const scheduleNext = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      const [freq, beats, bassFreq] = melody[step];
      const durSec = (beats * beatMs) / 1000;
      const now = this.ctx.currentTime;

      this.playCelestaNote(freq, now, durSec * 1.15, 0.24);
      if (bassFreq) {
        this.playWarmPad(bassFreq, now, durSec * 2.2, 0.14);
      }

      step = (step + 1) % melody.length;
      this.schedulerId = window.setTimeout(scheduleNext, beats * beatMs);
    };

    scheduleNext();
  }

  private playCelestaNote(freq: number, start: number, dur: number, amp: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, start);

    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.18, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(amp, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur + 0.6);

    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(this.masterGain);

    osc.start(start);
    osc2.start(start);
    osc.stop(start + dur + 0.7);
    osc2.stop(start + dur + 0.7);
  }

  private playWarmPad(freq: number, start: number, dur: number, amp: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(amp, start + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur + 0.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(start);
    osc.stop(start + dur + 0.6);
  }

  stopMusic(): void {
    this.isPlaying = false;
    this.pendingPlay = false;
    this.notify();

    if (this.ytReady && this.ytPlayer) {
      try {
        this.ytPlayer.pauseVideo();
      } catch {
        // Ignore
      }
    }
    if (this.schedulerId !== null) {
      clearTimeout(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.3);
      } catch {
        // Ignore
      }
    }
  }
}

export const audioEngine = new ChristmasAudioEngine();
