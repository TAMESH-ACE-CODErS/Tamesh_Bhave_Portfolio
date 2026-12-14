type ReelTheme = 'dark' | 'light';

interface ReelHandle {
  stop: () => void;
}

/**
 * Zero-asset Web Audio score.
 * - Reel: bounded voices.
 * - Dark/Apex: deep sub-bass (32-75Hz) + onyx ticks.
 * - Light/Conqueror: triumphant brass-and-chord fanfare.
 * - Theme toggle: short cue (bass sweep or victory hit).
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private reel: ReelHandle | null = null;
  private transition: ReelHandle | null = null;
  private pendingTheme: ReelTheme | null = null;
  private unlockBound = false;
  private introCancelled = false;

  /**
   * Create the AudioContext lazily. Only ever called from a real user
   * gesture (pointerdown / keydown / click) so browsers never log the
   * "AudioContext was not allowed to start" warning.
   */
  private createContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
      const length = Math.floor(this.ctx.sampleRate * 2);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const channel = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) channel[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  /**
   * Gesture-only entry point. Safe to call from pointerdown/keydown/click
   * handlers; never call it on mount or from timers.
   */
  ensure(): AudioContext | null {
    const ctx = this.createContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }
    return ctx;
  }

  private bindUnlock(): void {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    const resume = () => {
      const ctx = this.ensure();
      if (!ctx) return;
      const after = () => {
        if (this.introCancelled) { this.pendingTheme = null; return; }
        if (this.pendingTheme) {
          const theme = this.pendingTheme;
          this.pendingTheme = null;
          this.playReel(theme);
        }
      };
      if (ctx.state === 'running') after();
      else void ctx.resume().then(after).catch(() => undefined);
    };
    window.addEventListener('pointerdown', resume, { once: true });
    window.addEventListener('keydown', resume, { once: true });
  }

  private stopReelSources(): void {
    if (this.reel) {
      try { this.reel.stop(); } catch { /* noop */ }
      this.reel = null;
    }
  }

  private stopTransitionSources(): void {
    if (!this.transition) return;
    try { this.transition.stop(); } catch { /* noop */ }
    this.transition = null;
  }

  /** Public cleanup: stop any currently playing reel/transition audio nodes. */
  stopPreviousAudio(): void {
    this.pendingTheme = null;
    this.stopReelSources();
    this.stopTransitionSources();
  }

  /** Cancel intro reel playback/unlock so a skip gesture never starts deferred intro audio. */
  cancelIntroPlayback(): void {
    this.introCancelled = true;
    this.pendingTheme = null;
  }

  /** Hard stop used by intro skip: kill sources, mute master fast, and prevent deferred intro playback. */
  stopAllAudio(): void {
    this.cancelIntroPlayback();
    this.stopReelSources();
    this.stopTransitionSources();
    const ctx = this.ctx;
    const master = this.master;
    if (ctx && master) {
      try {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(0, now + 0.015);
        // Restore master for future (theme) sounds after the hard-stop window.
        master.gain.setValueAtTime(0.9, now + 0.03);
      } catch {
        try { master.gain.value = 0.9; } catch { /* noop */ }
      }
    }
  }

  private track<T extends AudioScheduledSourceNode>(sources: AudioScheduledSourceNode[], node: T): T {
    sources.push(node);
    return node;
  }

  playReel(theme: ReelTheme): void {
    if (this.introCancelled) return;
    // Never create/resume the context here: this runs on mount. If audio is
    // not already unlocked and running, queue the reel for the first gesture.
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.noiseBuffer || ctx.state !== 'running') {
      this.pendingTheme = theme;
      this.bindUnlock();
      return;
    }

    // Never stack: clean up any prior audio first.
    this.stopPreviousAudio();
    const now = ctx.currentTime;
    const sources: AudioScheduledSourceNode[] = [];
    const master = this.master;
    const track = <T extends AudioScheduledSourceNode>(node: T) => this.track(sources, node);
    const noise = track(ctx.createBufferSource());
    noise.buffer = this.noiseBuffer;
    noise.loop = true;

    if (theme === 'dark') this.scheduleOnyxScore(ctx, now, noise, master, track);
    else this.scheduleIvoryScore(ctx, now, noise, master, track);

    this.reel = {
      stop: () => {
        sources.forEach((source) => {
          try { source.stop(); } catch { /* noop */ }
          try { source.disconnect(); } catch { /* noop */ }
        });
      },
    };
  }

  /** Dark Apex: deep sub-bass 32-75Hz, onyx ticks, riser, resolve. */
  private scheduleOnyxScore(
    ctx: AudioContext,
    now: number,
    noise: AudioBufferSourceNode,
    master: GainNode,
    track: <T extends AudioScheduledSourceNode>(node: T) => T,
  ): void {
    const sub = track(ctx.createOscillator());
    sub.type = 'sine';
    sub.frequency.setValueAtTime(72, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 1.4);
    sub.frequency.exponentialRampToValueAtTime(32, now + 4.8);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.exponentialRampToValueAtTime(0.55, now + 0.08);
    subGain.gain.setValueAtTime(0.42, now + 1.2);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 5.0);
    const subLP = ctx.createBiquadFilter();
    subLP.type = 'lowpass';
    subLP.frequency.value = 90;
    sub.connect(subLP);
    subLP.connect(subGain);
    subGain.connect(master);
    sub.start(now);
    sub.stop(now + 5.05);

    const bedFilter = ctx.createBiquadFilter();
    bedFilter.type = 'lowpass';
    bedFilter.frequency.setValueAtTime(75, now);
    bedFilter.frequency.linearRampToValueAtTime(60, now + 5);
    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.0001, now);
    bedGain.gain.exponentialRampToValueAtTime(0.16, now + 0.25);
    bedGain.gain.exponentialRampToValueAtTime(0.06, now + 4.2);
    bedGain.gain.exponentialRampToValueAtTime(0.0001, now + 5);
    noise.connect(bedFilter);
    bedFilter.connect(bedGain);
    bedGain.connect(master);
    noise.start(now);
    noise.stop(now + 5.1);

    const impact = track(ctx.createOscillator());
    impact.type = 'sine';
    impact.frequency.setValueAtTime(64, now);
    impact.frequency.exponentialRampToValueAtTime(30, now + 0.9);
    const impactGain = ctx.createGain();
    impactGain.gain.setValueAtTime(0.0001, now);
    impactGain.gain.exponentialRampToValueAtTime(0.34, now + 0.05);
    impactGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
    impact.connect(impactGain);
    impactGain.connect(master);
    impact.start(now);
    impact.stop(now + 1.4);

    [1200, 1500, 1800, 2200].forEach((freq, i) => {
      const at = now + 0.9 + i;
      const tick = track(ctx.createOscillator());
      tick.type = 'triangle';
      tick.frequency.setValueAtTime(freq, at);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.045, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
      tick.connect(gain);
      gain.connect(master);
      tick.start(at);
      tick.stop(at + 0.18);
    });

    const riser = track(ctx.createBufferSource());
    riser.buffer = this.noiseBuffer;
    riser.loop = true;
    const riserFilter = ctx.createBiquadFilter();
    riserFilter.type = 'bandpass';
    riserFilter.Q.value = 7;
    riserFilter.frequency.setValueAtTime(320, now + 2.9);
    riserFilter.frequency.exponentialRampToValueAtTime(4200, now + 4.7);
    const riserGain = ctx.createGain();
    riserGain.gain.setValueAtTime(0.0001, now + 2.9);
    riserGain.gain.exponentialRampToValueAtTime(0.09, now + 4.5);
    riserGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.85);
    riser.connect(riserFilter);
    riserFilter.connect(riserGain);
    riserGain.connect(master);
    riser.start(now + 2.9);
    riser.stop(now + 4.9);

    [55, 110, 164.81, 220].forEach((freq, i) => {
      const at = now + 3.9;
      const voice = track(ctx.createOscillator());
      voice.type = i % 2 === 0 ? 'sine' : 'triangle';
      voice.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(i === 0 ? 0.16 : 0.06, at + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.35);
      voice.connect(gain);
      gain.connect(master);
      voice.start(at);
      voice.stop(now + 5.4);
    });
  }

  /** Conqueror: triumphant brass-and-chord fanfare. */
  private scheduleIvoryScore(
    ctx: AudioContext,
    now: number,
    noise: AudioBufferSourceNode,
    master: GainNode,
    track: <T extends AudioScheduledSourceNode>(node: T) => T,
  ): void {
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'highpass';
    airFilter.frequency.value = 1200;
    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.0001, now);
    airGain.gain.exponentialRampToValueAtTime(0.018, now + 0.4);
    airGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.9);
    noise.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(master);
    noise.start(now);
    noise.stop(now + 5);

    const timp = track(ctx.createOscillator());
    timp.type = 'sine';
    timp.frequency.setValueAtTime(96, now);
    timp.frequency.exponentialRampToValueAtTime(48, now + 0.5);
    const timpGain = ctx.createGain();
    timpGain.gain.setValueAtTime(0.0001, now);
    timpGain.gain.exponentialRampToValueAtTime(0.28, now + 0.02);
    timpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    timp.connect(timpGain);
    timpGain.connect(master);
    timp.start(now);
    timp.stop(now + 1);

    const motif: Array<[number, number[]]> = [
      [0.15, [130.81, 261.63, 329.63]],
      [0.95, [146.83, 293.66, 349.23]],
      [1.75, [164.81, 329.63, 392.0]],
      [2.8, [196.0, 392.0, 493.88]],
    ];
    motif.forEach(([offset, freqs]) => {
      const at = now + offset;
      freqs.forEach((freq, i) => {
        const voice = track(ctx.createOscillator());
        voice.type = 'sawtooth';
        voice.frequency.value = freq;
        voice.detune.value = (i - 1) * 4;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(900, at);
        lp.frequency.exponentialRampToValueAtTime(3400, at + 0.12);
        lp.frequency.exponentialRampToValueAtTime(700, at + 0.45);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.055, at + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.55);
        voice.connect(lp);
        lp.connect(gain);
        gain.connect(master);
        voice.start(at);
        voice.stop(at + 0.6);
      });
    });

    [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq, i) => {
      const at = now + 3.75;
      const voice = track(ctx.createOscillator());
      voice.type = i < 3 ? 'sawtooth' : 'triangle';
      voice.frequency.value = freq;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1200, at);
      lp.frequency.exponentialRampToValueAtTime(4200, at + 0.35);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.05, at + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.3);
      voice.connect(lp);
      lp.connect(gain);
      gain.connect(master);
      voice.start(at);
      voice.stop(now + 5.4);
    });
  }

  playThemeTransition(theme: ReelTheme): void {
    // Called from the theme toggle click (a real user gesture).
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    if (ctx.state !== 'running') {
      void ctx.resume().then(() => {
        if (this.ctx?.state === 'running') this.playThemeTransition(theme);
      }).catch(() => undefined);
      return;
    }
    this.stopPreviousAudio();
    const now = ctx.currentTime;
    const master = this.master;
    const sources: AudioScheduledSourceNode[] = [];
    const track = <T extends AudioScheduledSourceNode>(node: T) => this.track(sources, node);

    if (theme === 'dark') {
      const DUR = 3.4;
      const sub = track(ctx.createOscillator());
      sub.type = 'sine';
      sub.frequency.setValueAtTime(68, now);
      sub.frequency.exponentialRampToValueAtTime(38, now + 1.6);
      sub.frequency.exponentialRampToValueAtTime(30, now + DUR);
      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.0001, now);
      subGain.gain.exponentialRampToValueAtTime(0.5, now + 0.06);
      subGain.gain.setValueAtTime(0.44, now + 2.7);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + DUR);
      const subLP = ctx.createBiquadFilter(); subLP.type = 'lowpass'; subLP.frequency.value = 85;
      sub.connect(subLP); subLP.connect(subGain); subGain.connect(master);
      sub.start(now); sub.stop(now + DUR + 0.05);

      const body = track(ctx.createOscillator());
      body.type = 'triangle';
      body.frequency.setValueAtTime(110, now);
      body.frequency.exponentialRampToValueAtTime(55, now + DUR);
      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(0.0001, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.1, now + 0.1);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + DUR);
      body.connect(bodyGain); bodyGain.connect(master);
      body.start(now); body.stop(now + DUR + 0.05);

      if (this.noiseBuffer) {
        const noise = track(ctx.createBufferSource());
        noise.buffer = this.noiseBuffer; noise.loop = true;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 70;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.exponentialRampToValueAtTime(0.14, now + 0.3);
        ng.gain.setValueAtTime(0.1, now + 2.6);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + DUR);
        noise.connect(lp); lp.connect(ng); ng.connect(master);
        noise.start(now); noise.stop(now + DUR + 0.05);
      }
    } else {
      const notes = [1046.5, 1318.51, 1567.98, 2093.0, 2637.02];
      notes.forEach((freq, i) => {
        const at = now + i * 0.13;
        const partials: Array<{ ratio: number; gain: number }> = [
          { ratio: 1, gain: 0.11 },
          { ratio: 2.76, gain: 0.045 },
          { ratio: 5.4, gain: 0.018 },
        ];
        partials.forEach(({ ratio, gain }) => {
          const osc = track(ctx.createOscillator());
          osc.type = 'sine';
          osc.frequency.value = freq * ratio;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, at);
          g.gain.exponentialRampToValueAtTime(gain, at + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, at + 2.3);
          osc.connect(g); g.connect(master);
          osc.start(at); osc.stop(at + 2.4);
        });
      });
    }

    this.transition = {
      stop: () => {
        sources.forEach((source) => {
          try { source.stop(); } catch { /* noop */ }
          try { source.disconnect(); } catch { /* noop */ }
        });
      },
    };
  }

  stopTransition(): void { this.stopTransitionSources(); }
  playTheme(theme: ReelTheme): void { this.playThemeTransition(theme); }
  stopReel(): void { this.stopReelSources(); }

  playSkip(): void {
    // Called from the skip control (a real user gesture).
    const ctx = this.ensure();
    if (!ctx || !this.master || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(260, t + 0.08);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.16, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start();
    osc.stop(t + 0.16);
  }
}

export const audioEngine = new AudioEngine();
