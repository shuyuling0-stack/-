// 8-bit Web Audio API chiptune sound synthesizer + Christmas Song Sequencer

type OscType = OscillatorType;

interface SongNote {
  freq: number; // 0 = rest
  beats: number;
  bassFreq?: number;
}

interface ChristmasSong {
  id: string;
  title: string;
  tempoMs: number; // ms per beat
  notes: SongNote[];
}

// Standard equal-tempered note frequencies
const N = {
  R: 0,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
};

const CHRISTMAS_SONGS: ChristmasSong[] = [
  {
    id: 'jingle-bells',
    title: '铃儿响叮当',
    tempoMs: 220,
    notes: [
      { freq: N.E5, beats: 1, bassFreq: N.C3 },
      { freq: N.E5, beats: 1 },
      { freq: N.E5, beats: 2, bassFreq: N.G3 },
      { freq: N.E5, beats: 1, bassFreq: N.C3 },
      { freq: N.E5, beats: 1 },
      { freq: N.E5, beats: 2, bassFreq: N.G3 },
      { freq: N.E5, beats: 1, bassFreq: N.C3 },
      { freq: N.G5, beats: 1 },
      { freq: N.C5, beats: 1.5, bassFreq: N.G3 },
      { freq: N.D5, beats: 0.5 },
      { freq: N.E5, beats: 4, bassFreq: N.C3 },
      { freq: N.F5, beats: 1, bassFreq: N.F3 },
      { freq: N.F5, beats: 1 },
      { freq: N.F5, beats: 1.5, bassFreq: N.F3 },
      { freq: N.F5, beats: 0.5 },
      { freq: N.F5, beats: 1, bassFreq: N.C3 },
      { freq: N.E5, beats: 1 },
      { freq: N.E5, beats: 1 },
      { freq: N.E5, beats: 0.5 },
      { freq: N.E5, beats: 0.5 },
      { freq: N.E5, beats: 1, bassFreq: N.G3 },
      { freq: N.D5, beats: 1 },
      { freq: N.D5, beats: 1 },
      { freq: N.E5, beats: 1 },
      { freq: N.D5, beats: 2, bassFreq: N.G3 },
      { freq: N.G5, beats: 2, bassFreq: N.G3 },
      { freq: N.E5, beats: 1, bassFreq: N.C3 },
      { freq: N.E5, beats: 1 },
      { freq: N.E5, beats: 2, bassFreq: N.G3 },
      { freq: N.E5, beats: 1, bassFreq: N.C3 },
      { freq: N.E5, beats: 1 },
      { freq: N.E5, beats: 2, bassFreq: N.G3 },
      { freq: N.E5, beats: 1, bassFreq: N.C3 },
      { freq: N.G5, beats: 1 },
      { freq: N.C5, beats: 1.5, bassFreq: N.G3 },
      { freq: N.D5, beats: 0.5 },
      { freq: N.E5, beats: 4, bassFreq: N.C3 },
      { freq: N.F5, beats: 1, bassFreq: N.F3 },
      { freq: N.F5, beats: 1 },
      { freq: N.F5, beats: 1.5 },
      { freq: N.F5, beats: 0.5 },
      { freq: N.F5, beats: 1, bassFreq: N.C3 },
      { freq: N.E5, beats: 1 },
      { freq: N.E5, beats: 1 },
      { freq: N.E5, beats: 0.5 },
      { freq: N.E5, beats: 0.5 },
      { freq: N.G5, beats: 1, bassFreq: N.G3 },
      { freq: N.G5, beats: 1 },
      { freq: N.F5, beats: 1 },
      { freq: N.D5, beats: 1 },
      { freq: N.C5, beats: 4, bassFreq: N.C3 },
    ],
  },
  {
    id: 'we-wish-you',
    title: '祝你圣诞快乐',
    tempoMs: 240,
    notes: [
      { freq: N.D4, beats: 1, bassFreq: N.G3 },
      { freq: N.G4, beats: 1, bassFreq: N.G3 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.Fs4, beats: 0.5 },
      { freq: N.E4, beats: 1, bassFreq: N.C3 },
      { freq: N.E4, beats: 1 },
      { freq: N.E4, beats: 1 },
      { freq: N.A4, beats: 1, bassFreq: N.A3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.B4, beats: 0.5 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.Fs4, beats: 1, bassFreq: N.D3 },
      { freq: N.D4, beats: 1 },
      { freq: N.D4, beats: 1 },
      { freq: N.B4, beats: 1, bassFreq: N.G3 },
      { freq: N.B4, beats: 0.5 },
      { freq: N.C5, beats: 0.5 },
      { freq: N.B4, beats: 0.5 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 1, bassFreq: N.E3 },
      { freq: N.E4, beats: 1 },
      { freq: N.D4, beats: 0.5 },
      { freq: N.D4, beats: 0.5 },
      { freq: N.E4, beats: 1, bassFreq: N.C3 },
      { freq: N.A4, beats: 1, bassFreq: N.D3 },
      { freq: N.Fs4, beats: 1 },
      { freq: N.G4, beats: 3, bassFreq: N.G3 },
    ],
  },
  {
    id: 'silent-night',
    title: '平安夜',
    tempoMs: 310,
    notes: [
      { freq: N.G4, beats: 1.5, bassFreq: N.C3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 1 },
      { freq: N.E4, beats: 3, bassFreq: N.C3 },
      { freq: N.G4, beats: 1.5, bassFreq: N.C3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 1 },
      { freq: N.E4, beats: 3, bassFreq: N.C3 },
      { freq: N.D5, beats: 2, bassFreq: N.G3 },
      { freq: N.D5, beats: 1 },
      { freq: N.B4, beats: 3, bassFreq: N.G3 },
      { freq: N.C5, beats: 2, bassFreq: N.C3 },
      { freq: N.C5, beats: 1 },
      { freq: N.G4, beats: 3, bassFreq: N.C3 },
      { freq: N.A4, beats: 2, bassFreq: N.F3 },
      { freq: N.A4, beats: 1 },
      { freq: N.C5, beats: 1.5, bassFreq: N.F3 },
      { freq: N.B4, beats: 0.5 },
      { freq: N.A4, beats: 1 },
      { freq: N.G4, beats: 1.5, bassFreq: N.C3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 1 },
      { freq: N.E4, beats: 3, bassFreq: N.C3 },
    ],
  },
  {
    id: 'o-christmas-tree',
    title: '圣诞树之歌',
    tempoMs: 260,
    notes: [
      { freq: N.C4, beats: 1, bassFreq: N.C3 },
      { freq: N.F4, beats: 1.5, bassFreq: N.F3 },
      { freq: N.F4, beats: 0.5 },
      { freq: N.F4, beats: 1 },
      { freq: N.G4, beats: 1, bassFreq: N.C3 },
      { freq: N.A4, beats: 1.5, bassFreq: N.F3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.A4, beats: 1.5 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 1, bassFreq: N.C3 },
      { freq: N.A4, beats: 1 },
      { freq: N.Bb4, beats: 1, bassFreq: N.G3 },
      { freq: N.E4, beats: 1, bassFreq: N.C3 },
      { freq: N.G4, beats: 1 },
      { freq: N.F4, beats: 2, bassFreq: N.F3 },
      { freq: N.C5, beats: 0.5, bassFreq: N.F3 },
      { freq: N.C5, beats: 0.5 },
      { freq: N.A4, beats: 1 },
      { freq: N.D5, beats: 1.5, bassFreq: N.G3 },
      { freq: N.C5, beats: 0.5 },
      { freq: N.C5, beats: 1 },
      { freq: N.Bb4, beats: 1.5, bassFreq: N.C3 },
      { freq: N.Bb4, beats: 1 },
      { freq: N.Bb4, beats: 0.5 },
      { freq: N.G4, beats: 1 },
      { freq: N.C5, beats: 1.5, bassFreq: N.C3 },
      { freq: N.Bb4, beats: 0.5 },
      { freq: N.Bb4, beats: 1 },
      { freq: N.A4, beats: 2, bassFreq: N.F3 },
    ],
  },
  {
    id: 'rudolph',
    title: '红鼻子驯鹿',
    tempoMs: 225,
    notes: [
      { freq: N.G4, beats: 0.5, bassFreq: N.C3 },
      { freq: N.A4, beats: 1 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.E4, beats: 1, bassFreq: N.C3 },
      { freq: N.C5, beats: 1 },
      { freq: N.A4, beats: 1, bassFreq: N.F3 },
      { freq: N.G4, beats: 3, bassFreq: N.C3 },
      { freq: N.G4, beats: 0.5, bassFreq: N.C3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 1, bassFreq: N.G3 },
      { freq: N.C5, beats: 1 },
      { freq: N.B4, beats: 3, bassFreq: N.G3 },
      { freq: N.F4, beats: 0.5, bassFreq: N.G3 },
      { freq: N.G4, beats: 1 },
      { freq: N.F4, beats: 0.5 },
      { freq: N.D4, beats: 1, bassFreq: N.G3 },
      { freq: N.B4, beats: 1 },
      { freq: N.A4, beats: 1, bassFreq: N.G3 },
      { freq: N.G4, beats: 3, bassFreq: N.C3 },
      { freq: N.G4, beats: 0.5, bassFreq: N.C3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 1, bassFreq: N.G3 },
      { freq: N.A4, beats: 1 },
      { freq: N.E4, beats: 3, bassFreq: N.C3 },
    ],
  },
];

interface ScheduledSongNote {
  freq: number;
  bassFreq?: number;
  offsetSec: number;
  durSec: number;
  scheduled: boolean;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = false;
  private manuallyMuted = false;
  private volume = 0.45;
  private hasPlayedBoot = false;
  private hardwareUnlocked = false;
  private listenersAttached = false;

  private songIntervalId: number | null = null;
  private activeSongId: string | null = null;
  private activeOscillators = new Set<OscillatorNode>();
  private onSongEndCallback: (() => void) | null = null;

  constructor() {
    this.attachAutoUnlockListeners();
  }

  private attachAutoUnlockListeners(): void {
    if (typeof window === 'undefined' || this.listenersAttached) return;
    this.listenersAttached = true;

    const handleGesture = () => {
      this.unlockFromGesture();
    };

    window.addEventListener('pointerdown', handleGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', handleGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleGesture, { capture: true, passive: true });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    return this.ctx;
  }

  public unlockFromGesture(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state !== 'running') {
      void ctx.resume().catch(() => {});
    }

    // Play a 1-sample silent buffer once to unlock Web Audio on iOS/Safari & strict mobile browsers
    if (!this.hardwareUnlocked) {
      try {
        const buffer = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
        this.hardwareUnlocked = true;
      } catch {
        // Ignore if context cannot start yet
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(next: number): void {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  public autoEnableIfFirstInteraction(): boolean {
    this.unlockFromGesture();
    if (!this.enabled && !this.manuallyMuted) {
      this.enabled = true;
      this.hasPlayedBoot = true;
    }
    return this.enabled;
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    this.manuallyMuted = !this.enabled;
    if (this.enabled) {
      this.unlockFromGesture();
      if (!this.hasPlayedBoot) {
        this.hasPlayedBoot = true;
        this.playBoot();
      } else {
        this.playPop();
      }
    } else {
      this.stopMusic();
      this.stopAllActiveOscillators();
    }
    return this.enabled;
  }

  public forceEnable(): boolean {
    this.manuallyMuted = false;
    this.enabled = true;
    this.hasPlayedBoot = true;
    this.unlockFromGesture();
    return this.enabled;
  }

  private stopAllActiveOscillators(): void {
    this.activeOscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Already stopped
      }
    });
    this.activeOscillators.clear();
  }

  private scheduleOscillatorAt(
    ctx: AudioContext,
    freq: number,
    duration: number,
    type: OscType,
    startTime: number,
    gainScale: number,
    slideToFreq?: number
  ): void {
    if (!this.enabled || this.volume <= 0.01 || freq <= 0) return;

    const targetNode = this.masterGain || ctx.destination;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const safeDuration = Math.max(0.03, duration);
    const attackEnd = startTime + Math.min(0.01, safeDuration * 0.25);
    const stopTime = startTime + safeDuration;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (slideToFreq && slideToFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), stopTime);
    }

    const peak = Math.max(0.001, gainScale);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, attackEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, stopTime);

    osc.connect(gain);
    gain.connect(targetNode);

    this.activeOscillators.add(osc);
    osc.onended = () => {
      this.activeOscillators.delete(osc);
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    };

    osc.start(startTime);
    osc.stop(stopTime + 0.02);
  }

  private tone(
    freq: number,
    duration: number,
    type: OscType = 'square',
    delay = 0,
    gainScale = 0.3,
    slideToFreq?: number
  ): void {
    if (!this.enabled || this.volume <= 0.01 || freq <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const trigger = () => {
      if (!this.enabled || ctx.state !== 'running') return;
      const start = ctx.currentTime + Math.max(0, delay);
      this.scheduleOscillatorAt(ctx, freq, duration, type, start, gainScale, slideToFreq);
    };

    if (ctx.state === 'running') {
      trigger();
    } else {
      void ctx
        .resume()
        .then(() => {
          trigger();
        })
        .catch(() => {});
    }
  }

  public playBoot(): void {
    this.tone(523.25, 0.09, 'square', 0.0, 0.25);
    this.tone(659.25, 0.09, 'square', 0.09, 0.25);
    this.tone(783.99, 0.09, 'square', 0.18, 0.25);
    this.tone(1046.5, 0.22, 'square', 0.27, 0.28);
  }

  public playPop(): void {
    this.tone(360, 0.07, 'triangle', 0, 0.36, 760);
  }

  public playCatClick(): void {
    this.tone(680, 0.06, 'square', 0, 0.24, 920);
    this.tone(860, 0.09, 'triangle', 0.055, 0.28, 620);
  }

  public playCoin(): void {
    this.tone(987.77, 0.08, 'square', 0, 0.26);
    this.tone(1318.51, 0.26, 'square', 0.08, 0.26);
  }

  public playStar(): void {
    this.tone(1174.66, 0.08, 'triangle', 0, 0.3);
    this.tone(1567.98, 0.09, 'triangle', 0.07, 0.28);
    this.tone(2093.0, 0.18, 'sine', 0.14, 0.24);
  }

  public playShake(): void {
    const notes = [280, 370, 240, 410, 300, 460];
    notes.forEach((f, idx) => {
      this.tone(f, 0.06, 'square', idx * 0.065, 0.22, f * 1.25);
    });
  }

  public playVictory(): void {
    const melody: Array<[number, number, number]> = [
      [523.25, 0.09, 0],
      [659.25, 0.09, 0.1],
      [783.99, 0.09, 0.2],
      [1046.5, 0.14, 0.3],
      [783.99, 0.09, 0.46],
      [1046.5, 0.32, 0.57],
    ];
    melody.forEach(([freq, dur, delay]) => {
      this.tone(freq, dur, 'square', delay, 0.25);
      this.tone(freq * 0.5, dur, 'triangle', delay, 0.18);
    });
  }

  public playSurprise(): void {
    this.tone(587.33, 0.07, 'square', 0, 0.24);
    this.tone(739.99, 0.07, 'square', 0.08, 0.24);
    this.tone(880.0, 0.07, 'square', 0.16, 0.24);
    this.tone(1174.66, 0.22, 'square', 0.24, 0.26);
  }

  public stopMusic(): void {
    if (this.songIntervalId !== null) {
      window.clearInterval(this.songIntervalId);
      this.songIntervalId = null;
    }
    this.activeSongId = null;
    this.onSongEndCallback = null;
    this.stopAllActiveOscillators();
  }

  public playRandomChristmasSong(onComplete?: () => void): string {
    this.forceEnable();
    const prevId = this.activeSongId;
    this.stopMusic();

    const candidates = CHRISTMAS_SONGS.filter((s) => s.id !== prevId);
    const chosen =
      candidates[Math.floor(Math.random() * candidates.length)] || CHRISTMAS_SONGS[0];

    this.activeSongId = chosen.id;
    this.onSongEndCallback = onComplete || null;

    let offsetSec = 0;
    const timeline: ScheduledSongNote[] = chosen.notes.map((note) => {
      const beatSec = (note.beats * chosen.tempoMs) / 1000;
      const item: ScheduledSongNote = {
        freq: note.freq,
        bassFreq: note.bassFreq,
        offsetSec,
        durSec: Math.max(0.08, beatSec - 0.03),
        scheduled: false,
      };
      offsetSec += beatSec;
      return item;
    });
    const totalDurationSec = offsetSec;

    const ctx = this.ensureContext();
    if (!ctx) return chosen.title;

    let songAnchorTime: number | null = null;
    const lookaheadSec = 0.22;

    const tick = () => {
      if (this.activeSongId !== chosen.id || !this.enabled) {
        return;
      }
      if (ctx.state !== 'running') {
        void ctx.resume().catch(() => {});
        return;
      }

      if (songAnchorTime === null) {
        songAnchorTime = ctx.currentTime + 0.03;
      }

      const now = ctx.currentTime;
      for (const note of timeline) {
        if (note.scheduled) continue;
        const noteStart = songAnchorTime + note.offsetSec;
        if (noteStart <= now + lookaheadSec) {
          note.scheduled = true;
          const safeStart = Math.max(now, noteStart);
          if (note.freq > 0) {
            this.scheduleOscillatorAt(ctx, note.freq, note.durSec, 'square', safeStart, 0.22);
          }
          if (note.bassFreq && note.bassFreq > 0) {
            this.scheduleOscillatorAt(
              ctx,
              note.bassFreq,
              Math.min(0.42, note.durSec * 1.3),
              'triangle',
              safeStart,
              0.18
            );
          }
        }
      }

      if (now >= songAnchorTime + totalDurationSec + 0.15) {
        const cb = this.onSongEndCallback;
        this.stopMusic();
        cb?.();
      }
    };

    const startScheduler = () => {
      if (this.activeSongId !== chosen.id) return;
      tick();
      this.songIntervalId = window.setInterval(tick, 45);
    };

    if (ctx.state === 'running') {
      startScheduler();
    } else {
      void ctx
        .resume()
        .then(() => {
          startScheduler();
        })
        .catch(() => {
          startScheduler();
        });
    }

    return chosen.title;
  }
}

export const soundEngine = new SoundEngine();
