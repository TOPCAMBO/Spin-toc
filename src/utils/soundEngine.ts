import {
  LandingSoundType,
  SpinTickSoundType,
  WinnerSoundType,
} from '../types/wheel';

export interface SoundOption<T extends string> {
  id: T;
  label: string;
  description: string;
}

export const SPIN_TICK_SOUND_OPTIONS: SoundOption<SpinTickSoundType>[] = [
  {
    id: 'default_tick',
    label: 'Default Tick',
    description: 'Crisp classic wheel peg click',
  },
  {
    id: 'wooden_click',
    label: 'Wooden Click',
    description: 'Warm dry woodblock tap',
  },
  {
    id: 'pop',
    label: 'Pop',
    description: 'Playful rising bubble pop',
  },
  {
    id: 'arcade_beep',
    label: 'Arcade Beep',
    description: 'Retro 8-bit square blip',
  },
  {
    id: 'soft_bell',
    label: 'Soft Bell',
    description: 'Gentle glassy chime pulse',
  },
  {
    id: 'mute',
    label: 'Mute',
    description: 'Silent spin ticks',
  },
];

export const WINNER_SOUND_OPTIONS: SoundOption<WinnerSoundType>[] = [
  {
    id: 'default_fanfare',
    label: 'Default Fanfare',
    description: 'Upbeat arcade victory chord',
  },
  {
    id: 'cheerful_chime',
    label: 'Cheerful Chime',
    description: 'Sparkling ascending bell arpeggio',
  },
  {
    id: 'victory_trumpet',
    label: 'Victory Trumpet',
    description: 'Triumphant brass bugle call',
  },
  {
    id: 'party_pop',
    label: 'Party Pop',
    description: 'Confetti popper burst & sparkle',
  },
  {
    id: 'cash_register',
    label: 'Cash Register',
    description: 'Classic metallic ka-ching bell',
  },
  {
    id: 'mute',
    label: 'Mute',
    description: 'No winner celebration sound',
  },
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastTickTime = 0;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Browser will resume on next user gesture
      });
    }
    return this.ctx;
  }

  public unlock(): void {
    this.getContext();
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.6);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Plays a synthesized tick sound as each slice passes the top pointer.
   * Supports all offline Web Audio API spin tick presets.
   */
  public playTick(
    velocityNorm = 0.5,
    soundType: SpinTickSoundType = 'default_tick',
    bypassThrottle = false
  ): void {
    if (soundType === 'mute') return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Prevent audio muddiness during ultra-fast initial spin frames
    if (!bypassThrottle && now - this.lastTickTime < 0.022) return;
    this.lastTickTime = now;

    const vel = Math.min(1, Math.max(0, velocityNorm));

    switch (soundType) {
      case 'wooden_click':
        this.playWoodenClick(ctx, now, vel);
        break;
      case 'pop':
        this.playPopTick(ctx, now, vel);
        break;
      case 'arcade_beep':
        this.playArcadeBeep(ctx, now, vel);
        break;
      case 'soft_bell':
        this.playSoftBellTick(ctx, now, vel);
        break;
      case 'default_tick':
      default:
        this.playDefaultTick(ctx, now, vel);
        break;
    }
  }

  /** Preview helper for spin tick sounds inside the Wheel Sounds modal. */
  public previewTickSound(soundType: SpinTickSoundType): void {
    if (soundType === 'mute') return;
    this.unlock();
    this.playTick(0.65, soundType, true);
  }

  private playDefaultTick(ctx: AudioContext, now: number, vel: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    const baseFreq = 680 + vel * 420;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.032);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(1.4, now);

    const peakGain = 0.22 + vel * 0.1;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.038);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.042);
  }

  private playWoodenClick(ctx: AudioContext, now: number, vel: number): void {
    // Primary woodblock resonant tone
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    const fundamental = 760 + vel * 180;
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(fundamental, now);
    osc1.frequency.exponentialRampToValueAtTime(fundamental * 0.72, now + 0.026);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(fundamental * 1.62, now);
    osc2.frequency.exponentialRampToValueAtTime(fundamental * 1.1, now + 0.02);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.Q.setValueAtTime(2.6, now);

    const peak = 0.26 + vel * 0.08;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.034);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.038);
    osc2.stop(now + 0.038);

    // Subtle crisp dry mallet transient
    this.triggerNoiseBurst(ctx, now, 2200, 0.014, 0.08 + vel * 0.04);
  }

  private playPopTick(ctx: AudioContext, now: number, vel: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    const startFreq = 260 + vel * 90;
    const endFreq = 720 + vel * 260;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.036);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24 + vel * 0.08, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.044);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.048);
  }

  private playArcadeBeep(ctx: AudioContext, now: number, vel: number): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'square';
    const freq = 780 + vel * 460;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.setValueAtTime(freq * 1.12, now + 0.014);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11 + vel * 0.05, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.034);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.038);
  }

  private playSoftBellTick(ctx: AudioContext, now: number, vel: number): void {
    const base = 1318.5 + vel * 240; // E6 region
    const partials = [
      { mult: 1, vol: 0.14 + vel * 0.04, dur: 0.095 },
      { mult: 2.756, vol: 0.045, dur: 0.055 },
    ];

    partials.forEach(({ mult, vol, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * mult, now);

      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    });
  }

  /**
   * Plays one of the Wheel Editor winner celebration sounds (offline Web Audio API).
   */
  public playWinnerSound(type: WinnerSoundType): void {
    if (type === 'mute') return;
    this.unlock();

    switch (type) {
      case 'cheerful_chime':
        this.playCheerfulChime();
        break;
      case 'victory_trumpet':
        this.playVictoryTrumpet();
        break;
      case 'party_pop':
        this.playPartyPop();
        break;
      case 'cash_register':
        this.playCashRegister();
        break;
      case 'default_fanfare':
      default:
        this.playFanfare();
        break;
    }
  }

  /**
   * Plays one of the synthesized comedy landing sounds (legacy Settings modal support).
   * Returns the resolved concrete sound name played (helpful when 'random' is selected).
   */
  public playLandingSound(
    type: LandingSoundType
  ): Exclude<LandingSoundType, 'random'> {
    const concreteList: Exclude<LandingSoundType, 'random'>[] = [
      'fanfare',
      'rimshot',
      'boing',
      'sad_trombone',
    ];
    const resolved =
      type === 'random'
        ? concreteList[Math.floor(Math.random() * concreteList.length)]
        : type;

    switch (resolved) {
      case 'fanfare':
        this.playFanfare();
        break;
      case 'rimshot':
        this.playRimshot();
        break;
      case 'boing':
        this.playBoing();
        break;
      case 'sad_trombone':
        this.playSadTrombone();
        break;
    }
    return resolved;
  }

  /** Upbeat brassy arcade victory fanfare (C5 -> E5 -> G5 -> C6 chord). */
  private playFanfare(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [
      { freq: 523.25, start: 0, dur: 0.12 },
      { freq: 659.25, start: 0.11, dur: 0.12 },
      { freq: 783.99, start: 0.22, dur: 0.14 },
      { freq: 1046.5, start: 0.36, dur: 0.48 },
    ];

    notes.forEach(({ freq, start, dur }) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now + start);
      osc2.frequency.setValueAtTime(freq * 1.004, now + start);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2800, now + start);
      filter.frequency.exponentialRampToValueAtTime(1400, now + start + dur);

      gain.gain.setValueAtTime(0.001, now + start);
      gain.gain.linearRampToValueAtTime(0.16, now + start + 0.018);
      gain.gain.setValueAtTime(0.14, now + start + dur * 0.65);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now + start);
      osc2.start(now + start);
      osc1.stop(now + start + dur + 0.02);
      osc2.stop(now + start + dur + 0.02);
    });

    // Harmony triad under the final C6
    [523.25, 659.25, 783.99].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + 0.36);
      gain.gain.setValueAtTime(0.001, now + 0.36);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.39);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.84);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.36);
      osc.stop(now + 0.86);
    });
  }

  /** Sparkling ascending glockenspiel / bell chime arpeggio. */
  private playCheerfulChime(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [
      { freq: 1046.5, start: 0.0, dur: 0.28 }, // C6
      { freq: 1174.66, start: 0.07, dur: 0.28 }, // D6
      { freq: 1318.51, start: 0.14, dur: 0.32 }, // E6
      { freq: 1567.98, start: 0.22, dur: 0.38 }, // G6
      { freq: 2093.0, start: 0.31, dur: 0.62 }, // C7
    ];

    notes.forEach(({ freq, start, dur }) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now + start);
      osc2.frequency.setValueAtTime(freq * 2, now + start);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.22, now + start);

      gain.gain.setValueAtTime(0.0008, now + start);
      gain.gain.linearRampToValueAtTime(0.18, now + start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + start + dur);

      osc1.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now + start);
      osc2.start(now + start);
      osc1.stop(now + start + dur + 0.02);
      osc2.stop(now + start + dur + 0.02);
    });
  }

  /** Triumphant brass victory trumpet bugle call (G4 -> C5 -> E5 -> G5 -> E5 -> G5!). */
  private playVictoryTrumpet(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const call = [
      { freq: 392.0, start: 0.0, dur: 0.1 }, // G4
      { freq: 523.25, start: 0.11, dur: 0.1 }, // C5
      { freq: 659.25, start: 0.22, dur: 0.1 }, // E5
      { freq: 783.99, start: 0.33, dur: 0.2 }, // G5
      { freq: 659.25, start: 0.55, dur: 0.11 }, // E5
      { freq: 783.99, start: 0.68, dur: 0.52, vibrato: true }, // G5 held
    ];

    call.forEach(({ freq, start, dur, vibrato }) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq, now + start);
      osc2.frequency.setValueAtTime(freq * 1.006, now + start);

      if (vibrato) {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(6.0, now + start + 0.1);
        lfoGain.gain.setValueAtTime(5.5, now + start + 0.1);
        lfo.connect(lfoGain);
        lfoGain.connect(osc1.frequency);
        lfoGain.connect(osc2.frequency);
        lfo.start(now + start + 0.1);
        lfo.stop(now + start + dur + 0.02);
      }

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now + start);
      filter.frequency.exponentialRampToValueAtTime(3400, now + start + 0.045);
      filter.frequency.exponentialRampToValueAtTime(1900, now + start + dur);
      filter.Q.setValueAtTime(1.8, now + start);

      gain.gain.setValueAtTime(0.001, now + start);
      gain.gain.linearRampToValueAtTime(0.14, now + start + 0.022);
      gain.gain.setValueAtTime(0.125, now + start + dur * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now + start);
      osc2.start(now + start);
      osc1.stop(now + start + dur + 0.03);
      osc2.stop(now + start + dur + 0.03);
    });
  }

  /** Confetti cannon party pop: punchy pop + crisp streamer burst + bright sparkles. */
  private playPartyPop(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Punchy cork/popper thump
    this.triggerDrum(ctx, now, 320, 68, 0.11, 0.34);

    // 2. Crisp air-burst pop noise
    this.triggerNoiseBurst(ctx, now + 0.01, 2400, 0.14, 0.24);
    this.triggerNoiseBurst(ctx, now + 0.03, 5200, 0.19, 0.14);

    // 3. Festive sparkling confetti notes
    const sparkles = [
      { freq: 880, start: 0.06, dur: 0.16 },
      { freq: 1174.66, start: 0.11, dur: 0.18 },
      { freq: 1396.91, start: 0.16, dur: 0.2 },
      { freq: 1760, start: 0.21, dur: 0.32 },
      { freq: 2349.32, start: 0.27, dur: 0.35 },
    ];

    sparkles.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, now + start + dur);

      gain.gain.setValueAtTime(0.001, now + start);
      gain.gain.linearRampToValueAtTime(0.11, now + start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    });
  }

  /** Classic mechanical "Ka-Ching!" cash register bell. */
  private playCashRegister(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Mechanical drawer latch ("Ka-")
    this.triggerNoiseBurst(ctx, now, 1800, 0.05, 0.18);
    this.triggerNoiseBurst(ctx, now + 0.045, 3100, 0.045, 0.14);
    this.triggerDrum(ctx, now + 0.01, 220, 110, 0.055, 0.16);

    // 2. Metallic drawer coin clink
    this.triggerNoiseBurst(ctx, now + 0.09, 6400, 0.06, 0.12);

    // 3. Bright metallic register bell ("-Ching!")
    const bellStart = now + 0.12;
    const bellPartials = [
      { freq: 1975.53, vol: 0.16, dur: 0.68 }, // B6
      { freq: 2637.02, vol: 0.14, dur: 0.58 }, // E7
      { freq: 3951.07, vol: 0.08, dur: 0.44 }, // B7
      { freq: 5274.04, vol: 0.045, dur: 0.32 }, // E8
    ];

    bellPartials.forEach(({ freq, vol, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, bellStart);

      gain.gain.setValueAtTime(0.0008, bellStart);
      gain.gain.linearRampToValueAtTime(vol, bellStart + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0006, bellStart + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(bellStart);
      osc.stop(bellStart + dur + 0.02);
    });
  }

  /** Classic comedy rimshot: Ba-Dum-Tss! */
  private playRimshot(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Snare hit ("Ba")
    this.triggerDrum(ctx, now, 185, 95, 0.09, 0.25);
    this.triggerNoiseBurst(ctx, now, 1600, 0.07, 0.16);

    // 2. Floor tom ("Dum")
    this.triggerDrum(ctx, now + 0.14, 140, 62, 0.14, 0.3);

    // 3. Crash cymbal shimmer ("Tss!")
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(5200, now + 0.28);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(8600, now + 0.28);
    bp.Q.setValueAtTime(0.7, now + 0.28);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now + 0.28);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.295);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);

    noise.connect(hp);
    hp.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now + 0.28);
    noise.stop(now + 0.8);
  }

  private triggerDrum(
    ctx: AudioContext,
    startTime: number,
    startFreq: number,
    endFreq: number,
    dur: number,
    vol: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + dur);

    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.01);
  }

  private triggerNoiseBurst(
    ctx: AudioContext,
    startTime: number,
    freq: number,
    dur: number,
    vol: number
  ): void {
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(startTime);
    noise.stop(startTime + dur + 0.01);
  }

  /** Springy cartoon boing with pitch sweep + rapid LFO vibrato wobble. */
  private playBoing(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const mainGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.65);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(17, now);
    lfoGain.gain.setValueAtTime(65, now);
    lfoGain.gain.exponentialRampToValueAtTime(10, now + 0.65);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    mainGain.gain.setValueAtTime(0.001, now);
    mainGain.gain.linearRampToValueAtTime(0.32, now + 0.02);
    mainGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

    osc.connect(mainGain);
    mainGain.connect(ctx.destination);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.7);
    lfo.stop(now + 0.7);
  }

  /** Classic descending "Wah-Wah-Wah-Waaaaah" sad trombone. */
  private playSadTrombone(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const steps = [
      { freq: 311.13, start: 0, dur: 0.25 }, // D#4
      { freq: 293.66, start: 0.27, dur: 0.25 }, // D4
      { freq: 277.18, start: 0.54, dur: 0.25 }, // C#4
      { freq: 261.63, start: 0.81, dur: 0.68, slideTo: 220 }, // C4 sliding down
    ];

    steps.forEach(({ freq, start, dur, slideTo }) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + start);
      if (slideTo) {
        osc.frequency.setValueAtTime(freq, now + start + 0.15);
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + start + dur);

        // Add subtle wobble on final note
        const vib = ctx.createOscillator();
        const vibGain = ctx.createGain();
        vib.frequency.setValueAtTime(5.5, now + start + 0.18);
        vibGain.gain.setValueAtTime(6, now + start + 0.18);
        vib.connect(vibGain);
        vibGain.connect(osc.frequency);
        vib.start(now + start + 0.18);
        vib.stop(now + start + dur + 0.02);
      }

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(950, now + start);
      filter.Q.setValueAtTime(3.2, now + start);

      gain.gain.setValueAtTime(0.001, now + start);
      gain.gain.linearRampToValueAtTime(0.18, now + start + 0.03);
      gain.gain.setValueAtTime(0.16, now + start + dur * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + start);
      osc.stop(now + start + dur + 0.03);
    });
  }
}

export const soundEngine = new SoundEngine();
