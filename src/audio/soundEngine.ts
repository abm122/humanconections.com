/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { i18n, SupportedLanguage, SUPPORTED_LANGUAGES } from '../services/i18n';
import { getBingoUiTexts } from '../services/bingoUiI18n';
import { formatBingoBallSpeech } from './bingoSpeechText';

export interface PauseTrack {
  id: string;
  name: string;
  description: string;
  tempo: number; // BPM
}

export interface SpeechNotice {
  type: 'quota' | 'key' | 'error';
  retryAfterSec?: number;
  message: string;
}

export const RIL_PAUSE_TRACKS: PauseTrack[] = [
  {
    id: 'ril_fanfare',
    name: '🎺 RIL Trivsel & Fanfare',
    description: 'Oppløftende horn og glade toner for fellesskap og latter',
    tempo: 120,
  },
  {
    id: 'coffee_break',
    name: '☕ Kaffepause & Hygge',
    description: 'Varm, rolig og behagelig klang for kaffekoppen og gode samtaler',
    tempo: 96,
  },
  {
    id: 'community_march',
    name: '🥁 Fellesmarsj & Allsang',
    description: 'Taktfast og lystig stemning som vekker humøret',
    tempo: 112,
  },
  {
    id: 'warm_chords',
    name: '🌿 Harmonisk Pauseklang',
    description: 'Avslappende harmonier for en fredelig pustepause',
    tempo: 80,
  },
  {
    id: 'jubilee_waltz',
    name: '💃 Seiersvals & Livsglede',
    description: 'Feiende flott 3/4-takt som inviterer til smil og trivsel',
    tempo: 132,
  },
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private isSpeechEnabled: boolean = true;

  // Channel volumes
  private masterVol: number = 0.85;
  private sfxVol: number = 0.9;
  private speechVol: number = 0.9;
  private speechRate: number = 1.05;
  private ambientVol: number = 0.0; // off by default, controlled via Mixer
  private pauseMusicVol: number = 0.7;

  // Ambient sound nodes
  private ambientGain: GainNode | null = null;
  private ambientOscs: OscillatorNode[] = [];

  // RIL Pause Music Synthesis state
  private isPlayingPauseMusicState: boolean = false;
  private currentPauseTrackId: string = 'ril_fanfare';
  private pauseMusicInterval: number | null = null;
  private pauseMusicGain: GainNode | null = null;
  private pauseMusicStep: number = 0;

  // Web Speech Synthesis reliability & voice matching state
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private failedVoiceURIs: Set<string> = new Set();
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private speechDispatchTimer: number | null = null;
  private speechSequence: number = 0;
  private lastSpokenBallKey: string = '';
  private lastSpokenBallAt: number = 0;

  // Server-side neural TTS cache & active audio playback state
  private serverTtsCache: Map<string, string> = new Map();
  private serverTtsBufferCache: Map<string, ArrayBuffer> = new Map();
  private serverTtsAbort: AbortController | null = null;
  private currentTtsAudio: HTMLAudioElement | null = null;
  private currentTtsSource: AudioBufferSourceNode | null = null;
  private pendingBlockedTts: {
    arrayBuffer?: ArrayBuffer;
    objectUrl: string;
    lang: SupportedLanguage;
    rate: number;
    seq: number;
  } | null = null;
  private serverTtsCooldownUntil: number = 0;
  private speechNoticeListeners: Set<(notice: SpeechNotice | null) => void> = new Set();
  private lastSpeechNotice: SpeechNotice | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const refreshVoices = () => {
        try {
          const loaded = window.speechSynthesis.getVoices();
          if (loaded && loaded.length > 0) {
            this.cachedVoices = loaded;
          }
        } catch {
          // ignore
        }
      };
      refreshVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    }

    if (typeof window !== 'undefined') {
      const handleGestureUnlock = () => {
        this.unlockAudio();
      };
      window.addEventListener('pointerdown', handleGestureUnlock, { passive: true });
      window.addEventListener('touchstart', handleGestureUnlock, { passive: true });
      window.addEventListener('keydown', handleGestureUnlock, { passive: true });
    }

    try {
      if (i18n.getLanguage() === 'ti') {
        this.warmServerTts('ti');
      }
      i18n.subscribe((newLang) => {
        this.cancelSpeech();
        if (newLang === 'ti') {
          this.warmServerTts('ti');
        }
      });
    } catch {
      // ignore
    }
  }

  private lastWarmRequestedAt = 0;
  public warmServerTts(lang: SupportedLanguage = this.getActiveLanguage()) {
    if (typeof window === 'undefined' || lang !== 'ti') return;
    const now = Date.now();
    if (now - this.lastWarmRequestedAt < 30000) return;
    this.lastWarmRequestedAt = now;
    fetch('/api/tts/warm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lang }),
    }).catch(() => {});
  }

  public unlockAudio() {
    this.initCtx();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const pending = this.pendingBlockedTts;
    if (pending) {
      this.pendingBlockedTts = null;
      if (!this.isMuted && this.isSpeechEnabled && this.getActiveLanguage() === pending.lang) {
        if (this.lastSpeechNotice?.type === 'error') {
          this.emitSpeechNotice(null);
        }
        void this.playServerAudioClip(pending.arrayBuffer, pending.objectUrl, pending.lang, pending.rate, pending.seq);
      }
    }
  }

  private stopServerTtsPlayback() {
    if (this.serverTtsAbort) {
      try {
        this.serverTtsAbort.abort();
      } catch {
        // ignore
      }
      this.serverTtsAbort = null;
    }
    if (this.currentTtsSource) {
      try {
        this.currentTtsSource.onended = null;
        this.currentTtsSource.stop();
        this.currentTtsSource.disconnect();
      } catch {
        // ignore
      }
      this.currentTtsSource = null;
    }
    if (this.currentTtsAudio) {
      try {
        this.currentTtsAudio.pause();
        this.currentTtsAudio.currentTime = 0;
        this.currentTtsAudio.removeAttribute('src');
        this.currentTtsAudio.load();
      } catch {
        // ignore
      }
      this.currentTtsAudio = null;
    }
  }

  public cancelSpeech() {
    this.lastSpokenBallKey = '';
    this.lastSpokenBallAt = 0;
    this.speechSequence++;
    if (this.speechDispatchTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.speechDispatchTimer);
      this.speechDispatchTimer = null;
    }
    this.stopServerTtsPlayback();
    this.currentUtterance = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && typeof window !== 'undefined') {
      try {
        if (this.speechDispatchTimer !== null) {
          window.clearTimeout(this.speechDispatchTimer);
          this.speechDispatchTimer = null;
        }
        this.speechSequence++;
        this.stopServerTtsPlayback();
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        this.currentUtterance = null;
      } catch {
        // ignore
      }
    }
    if (this.ambientGain) {
      this.ambientGain.gain.setValueAtTime(muted ? 0 : this.ambientVol * this.masterVol, this.ctx?.currentTime || 0);
    }
    if (this.pauseMusicGain) {
      this.pauseMusicGain.gain.setValueAtTime(muted ? 0 : this.pauseMusicVol * this.masterVol * 0.22, this.ctx?.currentTime || 0);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  public setMasterVolume(v: number) {
    this.masterVol = Math.max(0, Math.min(1, v));
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(this.isMuted ? 0 : this.ambientVol * this.masterVol, this.ctx.currentTime);
    }
    if (this.pauseMusicGain && this.ctx) {
      this.pauseMusicGain.gain.setValueAtTime(this.isMuted ? 0 : this.pauseMusicVol * this.masterVol * 0.22, this.ctx.currentTime);
    }
  }

  public getMasterVolume() { return this.masterVol; }

  public setSfxVolume(v: number) {
    this.sfxVol = Math.max(0, Math.min(1, v));
  }
  public getSfxVolume() { return this.sfxVol; }

  public setSpeechVolume(v: number) {
    this.speechVol = Math.max(0, Math.min(1, v));
  }
  public getSpeechVolume() { return this.speechVol; }

  public setSpeechRate(r: number) {
    this.speechRate = Math.max(0.6, Math.min(1.6, r));
  }
  public getSpeechRate() { return this.speechRate; }

  public setSpeechEnabled(enabled: boolean) {
    this.isSpeechEnabled = enabled;
  }
  public getSpeechEnabled(): boolean {
    return this.isSpeechEnabled;
  }

  /**
   * Procedural Warm Ambient Hearth & Gentle Pad
   */
  public setAmbientVolume(v: number) {
    this.ambientVol = Math.max(0, Math.min(1, v));
    this.initCtx();
    if (!this.ctx) return;

    if (this.ambientVol > 0.01 && this.ambientOscs.length === 0) {
      try {
        const now = this.ctx.currentTime;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(this.isMuted ? 0 : this.ambientVol * this.masterVol * 0.15, now + 1.2);
        gain.connect(this.ctx.destination);
        this.ambientGain = gain;

        // Triad drone in C major (C3, G3, E4)
        const freqs = [130.81, 196.00, 329.63];
        freqs.forEach((f) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now);
          osc.connect(gain);
          osc.start(now);
          this.ambientOscs.push(osc);
        });
      } catch {
        // fail silent
      }
    } else if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(this.isMuted ? 0 : this.ambientVol * this.masterVol * 0.15, this.ctx.currentTime);
    }
  }
  public getAmbientVolume() { return this.ambientVol; }

  /**
   * RIL PAUSE MUSIC PROCEDURAL SYNTHESIZER
   * Generates warm, melodious, cheerful pause music directly via Web Audio API.
   * No external MP3 downloads required.
   */
  public getPauseTracks(): PauseTrack[] {
    return RIL_PAUSE_TRACKS;
  }

  public getCurrentPauseTrack(): string {
    return this.currentPauseTrackId;
  }

  public isPauseMusicPlaying(): boolean {
    return this.isPlayingPauseMusicState;
  }

  public setPauseMusicVolume(v: number) {
    this.pauseMusicVol = Math.max(0, Math.min(1, v));
    if (this.pauseMusicGain && this.ctx) {
      this.pauseMusicGain.gain.setValueAtTime(
        this.isMuted ? 0 : this.pauseMusicVol * this.masterVol * 0.22,
        this.ctx.currentTime
      );
    }
  }

  public getPauseMusicVolume(): number {
    return this.pauseMusicVol;
  }

  public playPauseMusic(trackId?: string) {
    this.initCtx();
    if (!this.ctx) return;

    if (trackId) {
      this.currentPauseTrackId = trackId;
    }

    if (this.isPlayingPauseMusicState) {
      this.stopPauseMusic();
    }

    this.isPlayingPauseMusicState = true;
    this.pauseMusicStep = 0;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(
      this.isMuted ? 0 : this.pauseMusicVol * this.masterVol * 0.22,
      now + 0.5
    );
    gain.connect(this.ctx.destination);
    this.pauseMusicGain = gain;

    // Musical scales for procedural compositions
    const C_PENTATONIC = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
    const F_WARM = [174.61, 220.00, 261.63, 349.23, 440.00, 523.25];
    const G_MARCH = [196.00, 246.94, 293.66, 392.00, 493.88, 587.33];
    const AMBIENT_PAD = [130.81, 164.81, 196.00, 246.94, 293.66, 329.63];
    const WALTZ_NOTES = [261.63, 329.63, 392.00, 523.25, 440.00, 392.00];

    const stepInterval = this.currentPauseTrackId === 'warm_chords' ? 450 : 250;

    this.pauseMusicInterval = window.setInterval(() => {
      if (!this.ctx || !this.pauseMusicGain || !this.isPlayingPauseMusicState) return;

      try {
        const t = this.ctx.currentTime;
        const step = this.pauseMusicStep;
        this.pauseMusicStep = (this.pauseMusicStep + 1) % 32;

        let noteFreq = 440;
        let isChord = false;

        switch (this.currentPauseTrackId) {
          case 'ril_fanfare': {
            // Bright cheerful arpeggiated fanfare
            const mel = [0, 2, 4, 7, 4, 2, 0, 4, 7, 9, 7, 4, 2, 4, 7, 5];
            const idx = mel[step % mel.length] % C_PENTATONIC.length;
            noteFreq = C_PENTATONIC[idx];
            isChord = step % 4 === 0;
            break;
          }
          case 'coffee_break': {
            // Gentle mellow acoustic chords
            const idx = (step * 2) % F_WARM.length;
            noteFreq = F_WARM[idx];
            isChord = step % 8 === 0;
            break;
          }
          case 'community_march': {
            // Upbeat bouncy rhythm
            const pattern = [0, 0, 2, 3, 2, 0, 3, 4];
            noteFreq = G_MARCH[pattern[step % pattern.length] % G_MARCH.length];
            isChord = step % 2 === 0;
            break;
          }
          case 'warm_chords': {
            // Soothing relaxing pad
            noteFreq = AMBIENT_PAD[step % AMBIENT_PAD.length];
            isChord = true;
            break;
          }
          case 'jubilee_waltz': {
            // 3/4 waltz rhythm: Root on beat 1, chords on beats 2 & 3
            const beat = step % 3;
            if (beat === 0) {
              noteFreq = WALTZ_NOTES[0] / 2; // Deep bass
            } else {
              noteFreq = WALTZ_NOTES[(beat + (step % 6)) % WALTZ_NOTES.length];
              isChord = true;
            }
            break;
          }
          default:
            noteFreq = C_PENTATONIC[step % C_PENTATONIC.length];
        }

        // Main melody voice
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        osc.type = this.currentPauseTrackId === 'warm_chords' ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(noteFreq, t);

        const dur = this.currentPauseTrackId === 'warm_chords' ? 0.6 : 0.28;
        noteGain.gain.setValueAtTime(0.12, t);
        noteGain.gain.exponentialRampToValueAtTime(0.001, t + dur);

        osc.connect(noteGain);
        noteGain.connect(this.pauseMusicGain);
        osc.start(t);
        osc.stop(t + dur + 0.05);

        // Soft harmonic resonance for full sound
        if (isChord) {
          const osc2 = this.ctx.createOscillator();
          const gain2 = this.ctx.createGain();
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(noteFreq * 1.5, t);
          gain2.gain.setValueAtTime(0.06, t);
          gain2.gain.exponentialRampToValueAtTime(0.001, t + dur * 1.2);
          osc2.connect(gain2);
          gain2.connect(this.pauseMusicGain);
          osc2.start(t);
          osc2.stop(t + dur * 1.2 + 0.05);
        }
      } catch {
        // audio step fail silent
      }
    }, stepInterval);
  }

  public stopPauseMusic() {
    this.isPlayingPauseMusicState = false;
    if (this.pauseMusicInterval) {
      clearInterval(this.pauseMusicInterval);
      this.pauseMusicInterval = null;
    }
    if (this.pauseMusicGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.pauseMusicGain.gain.linearRampToValueAtTime(0.001, now + 0.3);
        setTimeout(() => {
          this.pauseMusicGain = null;
        }, 350);
      } catch {
        this.pauseMusicGain = null;
      }
    }
  }

  public togglePauseMusic(trackId?: string): boolean {
    if (this.isPlayingPauseMusicState) {
      this.stopPauseMusic();
      return false;
    } else {
      this.playPauseMusic(trackId);
      return true;
    }
  }

  /**
   * Tactile click sound
   */
  public playClick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.04);

      gain.gain.setValueAtTime(0.12 * this.sfxVol * this.masterVol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // Audio fail silent
    }
  }

  /**
   * Joyful bubble pop when marking a square
   */
  public playPop(pitchMultiplier: number = 1.0) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      const baseFreq = 380 * pitchMultiplier;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.2, now + 0.07);

      gain.gain.setValueAtTime(0.15 * this.sfxVol * this.masterVol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // Audio fail silent
    }
  }

  /**
   * Golden Sun Dauber harmonic chime
   */
  public playDaub(row: number = 2, col: number = 2) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]; // C5, D5, E5, G5, A5, C6
      const noteIndex = (row + col) % scale.length;
      const freq = scale[noteIndex];

      const now = this.ctx.currentTime;

      // Primary bell
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.2 * this.sfxVol * this.masterVol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.36);

      // Sparkle overtone
      const sparkle = this.ctx.createOscillator();
      const sparkleGain = this.ctx.createGain();
      sparkle.type = 'triangle';
      sparkle.frequency.setValueAtTime(freq * 2, now);
      sparkleGain.gain.setValueAtTime(0.08 * this.sfxVol * this.masterVol, now);
      sparkleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      sparkle.connect(sparkleGain);
      sparkleGain.connect(this.ctx.destination);

      sparkle.start(now);
      sparkle.stop(now + 0.22);
    } catch {
      // fail silent
    }
  }

  /**
   * Cage spinning metallic rattle & clack
   */
  public playCageTumble(intensity: number = 1.0) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const count = Math.max(2, Math.round(4 * intensity));
      for (let i = 0; i < count; i++) {
        const offset = i * 0.035 + Math.random() * 0.02;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(280 + Math.random() * 520, now + offset);

        gain.gain.setValueAtTime(0.06 * this.sfxVol * this.masterVol * intensity, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.045);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + offset);
        osc.stop(now + offset + 0.05);
      }
    } catch {
      // fail silent
    }
  }

  /**
   * Ball rolls down the chute
   */
  public playBallDrop() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);

      gain.gain.setValueAtTime(0.25 * this.sfxVol * this.masterVol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.5);
    } catch {
      // fail silent
    }
  }

  /**
   * Line Complete Fanfare
   */
  public playLineComplete() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      const now = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const startTime = now + idx * 0.08;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.18 * this.sfxVol * this.masterVol, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.42);
      });
    } catch {
      // fail silent
    }
  }

  /**
   * Triumphant BINGO Victory Celebration
   */
  public playBingoWin() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const melody = [
        { f: 523.25, t: 0.00, d: 0.12 },
        { f: 659.25, t: 0.12, d: 0.12 },
        { f: 783.99, t: 0.24, d: 0.12 },
        { f: 1046.5, t: 0.36, d: 0.35 },
        { f: 880.00, t: 0.72, d: 0.15 },
        { f: 1046.5, t: 0.88, d: 0.65 },
      ];

      const now = this.ctx.currentTime;
      melody.forEach((m) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const startTime = now + m.t;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(m.f, startTime);

        gain.gain.setValueAtTime(0.24 * this.sfxVol * this.masterVol, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + m.d);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + m.d + 0.05);
      });
    } catch {
      // fail silent
    }
  }

  /**
   * Returns the exact active UI language selected in the language menu.
   */
  public getActiveLanguage(): SupportedLanguage {
    try {
      return i18n.getLanguage();
    } catch {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('joypulse_language') as SupportedLanguage | null;
        if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
          return saved;
        }
      }
      return 'nb';
    }
  }

  private getSpeechLocale(lang: SupportedLanguage): string {
    return SUPPORTED_LANGUAGES.find((l) => l.code === lang)?.speechLocale || 'nb-NO';
  }

  private getAvailableVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    try {
      const freshVoices = window.speechSynthesis.getVoices();
      if (freshVoices && freshVoices.length > 0) {
        this.cachedVoices = freshVoices;
        return freshVoices;
      }
      return this.cachedVoices;
    } catch {
      return this.cachedVoices;
    }
  }

  private selectVoiceForLanguage(lang: SupportedLanguage, speechLocale: string): {
    voice: SpeechSynthesisVoice | null;
    voicesLoaded: boolean;
  } {
    const voices = this.getAvailableVoices();
    if (!voices || voices.length === 0) {
      return { voice: null, voicesLoaded: false };
    }

    const exactCandidates: Record<SupportedLanguage, string[]> = {
      nb: ['nb-no', 'no-no', 'nn-no', 'nb', 'no', 'nn', 'nob-nor', 'nor-nor', 'nno-nor', 'nob', 'nor', 'nno'],
      en: ['en-us', 'en-gb', 'en-au', 'en-ca', 'en-ie', 'en-nz', 'en', 'eng-usa', 'eng-gbr', 'eng'],
      sv: ['sv-se', 'sv-fi', 'sv', 'swe-swe', 'swe'],
      de: ['de-de', 'de-at', 'de-ch', 'de', 'deu-deu', 'deu', 'ger'],
      es: ['es-es', 'es-mx', 'es-us', 'es-419', 'es', 'spa-esp', 'spa'],
      fr: ['fr-fr', 'fr-ca', 'fr-be', 'fr-ch', 'fr', 'fra-fra', 'fra', 'fre'],
      ar: ['ar-sa', 'ar-eg', 'ar-ae', 'ar-ma', 'ar-jo', 'ar-lb', 'ar', 'ara-sau', 'ara'],
      ti: ['ti-er', 'ti-et', 'ti', 'tir-eri', 'tir-eth', 'tir'],
    };

    const prefixCandidates: Record<SupportedLanguage, string[]> = {
      nb: ['nb', 'no', 'nn', 'nob', 'nor', 'nno'],
      en: ['en', 'eng'],
      sv: ['sv', 'swe'],
      de: ['de', 'deu', 'ger'],
      es: ['es', 'spa'],
      fr: ['fr', 'fra', 'fre'],
      ar: ['ar', 'ara'],
      ti: ['ti', 'tir'],
    };

    const usableVoices = voices.filter((v) => !this.failedVoiceURIs.has(v.voiceURI));
    const basePool = usableVoices.length > 0 ? usableVoices : voices;
    // Never allow Amharic voices to impersonate Tigrinya
    const pool =
      lang === 'ti'
        ? basePool.filter((v) => {
            const vl = (v.lang || '').trim().toLowerCase().replace(/_/g, '-');
            const vn = (v.name || '').toLowerCase();
            return !vl.startsWith('am') && !/amharic|amarisk|አማርኛ/i.test(vn);
          })
        : basePool;

    // Prefer dedicated single-language voices over "Multilingual" voices (which auto-switch languages mid-sentence)
    const orderedPool = [
      ...pool.filter((v) => !/multilingual/i.test(v.name || '')),
      ...pool.filter((v) => /multilingual/i.test(v.name || '')),
    ];

    const normalizeTag = (raw: string) => raw.trim().toLowerCase().replace(/_/g, '-');
    const exactList = [normalizeTag(speechLocale), ...(exactCandidates[lang] || [])];

    for (const candidate of exactList) {
      const match = orderedPool.find((v) => normalizeTag(v.lang) === candidate);
      if (match) return { voice: match, voicesLoaded: true };
    }

    const prefixes = prefixCandidates[lang] || [lang];
    for (const prefix of prefixes) {
      const match = orderedPool.find((v) => {
        const vl = normalizeTag(v.lang);
        return vl === prefix || vl.startsWith(`${prefix}-`);
      });
      if (match) return { voice: match, voicesLoaded: true };
    }

    // Secondary check: match voice name ONLY if its lang tag is empty/undetermined (never override another explicit foreign language)
    const nameHints: Record<SupportedLanguage, RegExp> = {
      nb: /\b(norwegian|norsk|bokm[aå]l|nynorsk)\b/i,
      en: /\b(english)\b/i,
      sv: /\b(swedish|svensk|svenska)\b/i,
      de: /\b(german|deutsch)\b/i,
      es: /\b(spanish|espa[nñ]ol)\b/i,
      fr: /\b(french|fran[cç]ais)\b/i,
      ar: /\b(arabic|العربية)\b/i,
      ti: /\b(tigrinya|ትግርኛ)\b/i,
    };
    const nameMatch = orderedPool.find((v) => {
      const vl = normalizeTag(v.lang || '');
      const isNeutralTag = !vl || vl === 'und' || vl === 'unknown';
      return isNeutralTag && nameHints[lang].test(v.name || '');
    });

    return { voice: nameMatch || null, voicesLoaded: true };
  }

  private cacheServerTtsUrl(cacheKey: string, url: string, buffer?: ArrayBuffer) {
    if (this.serverTtsCache.has(cacheKey)) {
      this.serverTtsCache.delete(cacheKey);
    }
    this.serverTtsCache.set(cacheKey, url);
    if (buffer) {
      if (this.serverTtsBufferCache.has(cacheKey)) {
        this.serverTtsBufferCache.delete(cacheKey);
      }
      this.serverTtsBufferCache.set(cacheKey, buffer);
    }
    if (this.serverTtsCache.size > 250) {
      const oldestKey = this.serverTtsCache.keys().next().value;
      if (oldestKey) {
        const oldUrl = this.serverTtsCache.get(oldestKey);
        this.serverTtsCache.delete(oldestKey);
        this.serverTtsBufferCache.delete(oldestKey);
        if (oldUrl) {
          try {
            URL.revokeObjectURL(oldUrl);
          } catch {
            // ignore
          }
        }
      }
    }
  }

  private async playServerAudioClip(
    arrayBuffer: ArrayBuffer | undefined,
    objectUrl: string,
    lang: SupportedLanguage,
    playbackRate: number,
    seq: number,
    fallbackVoice?: SpeechSynthesisVoice | null,
    text?: string,
    opts?: { rate?: number; pitch?: number }
  ): Promise<boolean> {
    if (this.isMuted || !this.isSpeechEnabled) return false;
    const clampedRate = Math.max(0.75, Math.min(1.35, playbackRate));
    const vol = Math.max(0, Math.min(1, this.speechVol * this.masterVol));

    // Primary path: Web Audio AudioContext (immune to transient gesture expiry once AudioContext is unlocked)
    try {
      this.initCtx();
      if (this.ctx && arrayBuffer && arrayBuffer.byteLength > 0) {
        if (this.ctx.state === 'suspended') {
          await this.ctx.resume().catch(() => {});
        }
        if (this.ctx.state === 'running') {
          const decoded = await this.ctx.decodeAudioData(arrayBuffer.slice(0));
          if (seq !== this.speechSequence || this.isMuted || !this.isSpeechEnabled || this.getActiveLanguage() !== lang) {
            return false;
          }
          const source = this.ctx.createBufferSource();
          const gain = this.ctx.createGain();
          source.buffer = decoded;
          source.playbackRate.value = clampedRate;
          gain.gain.value = vol;
          source.connect(gain);
          gain.connect(this.ctx.destination);
          source.onended = () => {
            if (this.currentTtsSource === source) {
              this.currentTtsSource = null;
            }
          };
          this.currentTtsSource = source;
          source.start(0);
          this.pendingBlockedTts = null;
          return true;
        }
      }
    } catch {
      // Fall through to HTMLAudioElement fallback
    }

    // Secondary path: HTMLAudioElement
    try {
      const audio = new Audio(objectUrl);
      audio.volume = vol;
      audio.playbackRate = clampedRate;
      audio.onended = () => {
        if (this.currentTtsAudio === audio) {
          this.currentTtsAudio = null;
        }
      };
      audio.onerror = () => {
        if (this.currentTtsAudio === audio) {
          this.currentTtsAudio = null;
        }
        if (fallbackVoice && text && seq === this.speechSequence && this.getActiveLanguage() === lang) {
          this.trySpeakWithBrowserVoice(text, lang, fallbackVoice, seq, opts, false);
        }
      };
      this.currentTtsAudio = audio;
      await audio.play();
      this.pendingBlockedTts = null;
      return true;
    } catch (playErr) {
      this.pendingBlockedTts = {
        arrayBuffer,
        objectUrl,
        lang,
        rate: clampedRate,
        seq,
      };
      const isAutoplayBlocked =
        (playErr instanceof DOMException && playErr.name === 'NotAllowedError') ||
        /notallowed|interact|autoplay|gesture/i.test(String(playErr || ''));
      if (fallbackVoice && text && seq === this.speechSequence && this.getActiveLanguage() === lang) {
        this.trySpeakWithBrowserVoice(text, lang, fallbackVoice, seq, opts, false);
      } else if (!isAutoplayBlocked) {
        this.emitSpeechNotice({
          type: 'error',
          message: getBingoUiTexts(lang).serverTtsErrorFallback,
        });
      }
      return false;
    }
  }

  public subscribeSpeechNotice(listener: (notice: SpeechNotice | null) => void): () => void {
    this.speechNoticeListeners.add(listener);
    if (this.lastSpeechNotice) {
      listener(this.lastSpeechNotice);
    }
    return () => {
      this.speechNoticeListeners.delete(listener);
    };
  }

  public clearSpeechNotice() {
    this.emitSpeechNotice(null);
  }

  private emitSpeechNotice(notice: SpeechNotice | null) {
    this.lastSpeechNotice = notice;
    this.speechNoticeListeners.forEach((cb) => {
      try {
        cb(notice);
      } catch {
        // ignore listener errors
      }
    });
  }

  private trySpeakWithBrowserVoice(
    text: string,
    lang: SupportedLanguage,
    voice: SpeechSynthesisVoice,
    seq: number,
    opts?: { rate?: number; pitch?: number },
    allowServerFallback = true
  ): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    try {
      const synth = window.speechSynthesis;
      const speechLocale = this.getSpeechLocale(lang);
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice.lang || speechLocale;
      u.voice = voice;
      u.rate = opts?.rate ?? this.speechRate;
      u.pitch = opts?.pitch ?? 1.04;
      u.volume = this.speechVol * this.masterVol;

      let settled = false;
      let startWatchdog: number | null = null;
      const clearWatchdog = () => {
        if (startWatchdog !== null) {
          window.clearTimeout(startWatchdog);
          startWatchdog = null;
        }
      };

      u.onstart = () => {
        settled = true;
        clearWatchdog();
      };
      u.onend = () => {
        settled = true;
        clearWatchdog();
        if (this.currentUtterance === u) {
          this.currentUtterance = null;
        }
      };
      u.onerror = () => {
        settled = true;
        clearWatchdog();
        if (voice.voiceURI) {
          this.failedVoiceURIs.add(voice.voiceURI);
        }
        if (this.currentUtterance === u) {
          this.currentUtterance = null;
        }
        if (
          allowServerFallback &&
          seq === this.speechSequence &&
          !this.isMuted &&
          this.isSpeechEnabled &&
          this.getActiveLanguage() === lang
        ) {
          void this.speakViaServerTts(text, lang, seq, opts);
        }
      };

      const armWatchdog = () => {
        if (!allowServerFallback) return;
        startWatchdog = window.setTimeout(() => {
          startWatchdog = null;
          if (settled) return;
          if (seq !== this.speechSequence || this.isMuted || !this.isSpeechEnabled) return;
          if (this.getActiveLanguage() !== lang) return;
          // Browser voice silently failed to start (common on missing OS voice packs for nb/sv/ar/ti)
          if (voice.voiceURI) {
            this.failedVoiceURIs.add(voice.voiceURI);
          }
          try {
            synth.cancel();
          } catch {
            // ignore
          }
          if (this.currentUtterance === u) {
            this.currentUtterance = null;
          }
          void this.speakViaServerTts(text, lang, seq, opts);
        }, 850);
      };

      if (synth.paused) {
        synth.resume();
      }

      if (synth.speaking || synth.pending) {
        synth.cancel();
        this.speechDispatchTimer = window.setTimeout(() => {
          this.speechDispatchTimer = null;
          if (seq !== this.speechSequence || this.isMuted || !this.isSpeechEnabled) return;
          if (this.getActiveLanguage() !== lang) return;
          try {
            if (synth.paused) synth.resume();
            this.currentUtterance = u;
            armWatchdog();
            synth.speak(u);
          } catch {
            clearWatchdog();
            if (allowServerFallback) {
              void this.speakViaServerTts(text, lang, seq, opts);
            }
          }
        }, 65);
      } else {
        this.currentUtterance = u;
        armWatchdog();
        synth.speak(u);
      }
      return true;
    } catch {
      return false;
    }
  }

  private async speakViaServerTts(
    text: string,
    lang: SupportedLanguage,
    seq: number,
    opts?: { rate?: number; pitch?: number },
    fallbackVoice?: SpeechSynthesisVoice | null,
    attempt = 0
  ): Promise<void> {
    if (typeof window === 'undefined' || this.isMuted || !this.isSpeechEnabled) return;
    if (seq !== this.speechSequence || this.getActiveLanguage() !== lang) return;

    this.stopServerTtsPlayback();
    const cacheKey = `v3:${lang}:${text}`;
    let objectUrl = this.serverTtsCache.get(cacheKey);
    let arrayBuffer = this.serverTtsBufferCache.get(cacheKey);

    if (!objectUrl) {
      if (Date.now() < this.serverTtsCooldownUntil) {
        if (fallbackVoice) {
          this.trySpeakWithBrowserVoice(text, lang, fallbackVoice, seq, opts, false);
        }
        return;
      }

      const controller = new AbortController();
      this.serverTtsAbort = controller;
      try {
        const resp = await fetch('/api/tts/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: text.slice(0, 1150), lang }),
          signal: controller.signal,
        });
        if (!resp.ok) {
          let errBody: { code?: string; retryAfterSec?: number; error?: string } | null = null;
          try {
            errBody = await resp.json();
          } catch {
            errBody = null;
          }

          if (
            resp.status === 503 &&
            attempt < 2 &&
            !controller.signal.aborted &&
            seq === this.speechSequence
          ) {
            const retrySec = Number(errBody?.retryAfterSec || 0);
            const waitMs = Math.min(12000, Math.max(800, retrySec > 0 ? retrySec * 1000 + 200 : 1800));
            await new Promise((r) => window.setTimeout(r, waitMs));
            return this.speakViaServerTts(text, lang, seq, opts, fallbackVoice, attempt + 1);
          }

          if (resp.status >= 500 && attempt === 0 && !controller.signal.aborted && seq === this.speechSequence) {
            await new Promise((r) => window.setTimeout(r, 500));
            return this.speakViaServerTts(text, lang, seq, opts, fallbackVoice, 1);
          }

          if (fallbackVoice && seq === this.speechSequence && this.getActiveLanguage() === lang) {
            this.trySpeakWithBrowserVoice(text, lang, fallbackVoice, seq, opts, false);
            return;
          }

          if (resp.status >= 500) {
            this.serverTtsCooldownUntil = Date.now() + 2000;
            this.emitSpeechNotice({
              type: 'error',
              message: errBody?.error || getBingoUiTexts(lang).serverTtsErrorFallback,
            });
          }
          return;
        }

        const rawBuf = await resp.arrayBuffer();
        if (!rawBuf || rawBuf.byteLength === 0) return;
        arrayBuffer = rawBuf;
        const mimeType = resp.headers.get('content-type') || 'audio/wav';
        const blob = new Blob([rawBuf], { type: mimeType });
        objectUrl = URL.createObjectURL(blob);
        this.cacheServerTtsUrl(cacheKey, objectUrl, arrayBuffer);
        if (this.lastSpeechNotice) {
          this.emitSpeechNotice(null);
        }
      } catch {
        if (!controller.signal.aborted && attempt === 0 && seq === this.speechSequence && this.getActiveLanguage() === lang) {
          await new Promise((r) => window.setTimeout(r, 350));
          return this.speakViaServerTts(text, lang, seq, opts, fallbackVoice, 1);
        }
        if (fallbackVoice && seq === this.speechSequence && this.getActiveLanguage() === lang) {
          this.trySpeakWithBrowserVoice(text, lang, fallbackVoice, seq, opts, false);
        }
        return;
      } finally {
        if (this.serverTtsAbort === controller) {
          this.serverTtsAbort = null;
        }
      }
    } else {
      // Refresh LRU entry
      this.cacheServerTtsUrl(cacheKey, objectUrl, arrayBuffer);
    }

    if (seq !== this.speechSequence || this.isMuted || !this.isSpeechEnabled) return;
    if (this.getActiveLanguage() !== lang) return;

    const rate = opts?.rate ?? this.speechRate;
    await this.playServerAudioClip(arrayBuffer, objectUrl, lang, rate, seq, fallbackVoice, text, opts);
  }

  private dispatchSpeech(
    text: string,
    lang: SupportedLanguage,
    opts?: { rate?: number; pitch?: number }
  ) {
    if (this.isMuted || !this.isSpeechEnabled) return;
    if (typeof window === 'undefined') return;
    const cleanText = String(text || '').trim();
    if (!cleanText) return;

    const seq = ++this.speechSequence;
    if (this.speechDispatchTimer !== null) {
      window.clearTimeout(this.speechDispatchTimer);
      this.speechDispatchTimer = null;
    }
    this.stopServerTtsPlayback();

    const executeSpeak = () => {
      if (seq !== this.speechSequence || this.isMuted || !this.isSpeechEnabled) return;
      // Always re-verify the active language right before speaking
      if (this.getActiveLanguage() !== lang) return;

      // Always route Tigrinya directly through server Gemini TTS (authentic Eritrean Tigrinya),
      // because browser/OS voices either lack native Tigrinya or mispronounce Ge'ez with an Amharic accent.
      if (lang === 'ti') {
        if ('speechSynthesis' in window) {
          try {
            const synth = window.speechSynthesis;
            if (synth.speaking || synth.pending) {
              synth.cancel();
            }
          } catch {
            // ignore
          }
        }
        void this.speakViaServerTts(cleanText, lang, seq, opts, null);
        return;
      }

      if (!('speechSynthesis' in window)) {
        void this.speakViaServerTts(cleanText, lang, seq, opts);
        return;
      }

      try {
        const synth = window.speechSynthesis;
        const speechLocale = this.getSpeechLocale(lang);
        const { voice: matchedVoice } = this.selectVoiceForLanguage(lang, speechLocale);
        const isDedicatedVoice = Boolean(matchedVoice && !/multilingual/i.test(matchedVoice.name || ''));

        // If the browser lacks a dedicated single-language voice for the selected menu language
        // (common for nb, ar, sv), synthesize authentic speech directly via server TTS.
        if (!isDedicatedVoice || !matchedVoice) {
          if (synth.speaking || synth.pending) {
            synth.cancel();
          }
          void this.speakViaServerTts(cleanText, lang, seq, opts, matchedVoice);
          return;
        }

        const started = this.trySpeakWithBrowserVoice(cleanText, lang, matchedVoice, seq, opts, true);
        if (!started) {
          void this.speakViaServerTts(cleanText, lang, seq, opts, matchedVoice);
        }
      } catch {
        void this.speakViaServerTts(cleanText, lang, seq, opts);
      }
    };

    if (lang !== 'ti' && 'speechSynthesis' in window && this.getAvailableVoices().length === 0) {
      // Wait briefly once for Chromium async voice list hydration before deciding
      this.speechDispatchTimer = window.setTimeout(() => {
        this.speechDispatchTimer = null;
        executeSpeak();
      }, 140);
      return;
    }

    executeSpeak();
  }

  /**
   * Speak any UI / Quiz / game announcement strictly in the currently selected menu language.
   */
  public speakText(text: string, opts?: { rate?: number; pitch?: number }) {
    if (this.isMuted || !this.isSpeechEnabled) return;
    if (typeof window === 'undefined') return;
    const currentLang = this.getActiveLanguage();
    this.dispatchSpeech(text, currentLang, {
      rate: opts?.rate ?? Math.min(this.speechRate, 1.02),
      pitch: opts?.pitch ?? 1.04,
    });
  }

  /**
   * Speak ball announcement strictly in the currently selected menu language.
   * Uses full localized number words + exact voice binding (or server TTS) so drawn numbers are NEVER spoken in another language.
   */
  public speakBall(letter: string, number: number, _affirmation?: string) {
    if (this.isMuted || !this.isSpeechEnabled) return;
    if (typeof window === 'undefined') return;

    const currentLang = this.getActiveLanguage();
    const dedupKey = `${currentLang}:${letter}-${number}`;
    const now = Date.now();
    if (this.lastSpokenBallKey === dedupKey && now - this.lastSpokenBallAt < 450) {
      return;
    }
    this.lastSpokenBallKey = dedupKey;
    this.lastSpokenBallAt = now;

    const spokenText = formatBingoBallSpeech(letter, number, currentLang);
    this.dispatchSpeech(spokenText, currentLang, { rate: Math.min(this.speechRate, 1.02), pitch: 1.04 });
  }

  /**
   * Voice celebration announcement for Bingo / Line win in the active menu language.
   */
  public speakWin(isBingo: boolean) {
    if (this.isMuted || !this.isSpeechEnabled) return;
    if (typeof window === 'undefined') return;

    const currentLang = this.getActiveLanguage();
    const winPhrases: Record<SupportedLanguage, { bingo: string; line: string }> = {
      nb: { bingo: 'BINGO! Gratulerer med seieren!', line: 'Fullført rekke!' },
      en: { bingo: 'BINGO! Congratulations!', line: 'Line complete!' },
      sv: { bingo: 'BINGO! Grattis till vinsten!', line: 'Fullbordad rad!' },
      de: { bingo: 'BINGO! Herzlichen Glückwunsch!', line: 'Reihe komplett!' },
      es: { bingo: 'BINGO! Felicidades!', line: 'Línea completa!' },
      fr: { bingo: 'BINGO! Félicitations!', line: 'Ligne complète!' },
      ar: { bingo: 'بينجو! مبروك الفوز!', line: 'تم إكمال الصف!' },
      ti: { bingo: 'ቢንጎ! እንቋዕ ሓጎሰኩም!', line: 'መስመር መሊኡ!' },
    };

    const phrase = winPhrases[currentLang] || winPhrases.nb;
    this.dispatchSpeech(isBingo ? phrase.bingo : phrase.line, currentLang, {
      rate: 1.0,
      pitch: 1.15,
    });
  }
}

export const sounds = new SoundEngine();
