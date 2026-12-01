export interface AudioMixerConfig {
  muted: boolean;
  masterVolume: number; // 0..100
  sfxVolume: number; // 0..100
  ambientVolume: number; // 0..100
}

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientTimer: number | null = null;
  private ambientStep = 0;

  private muted = false;
  private masterVol = 0.85;
  private sfxVol = 0.9;
  private ambientVol = 0.35;
  private lastAlertTime = 0;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncGains();
  }

  public setAudioConfig(cfg: AudioMixerConfig): void {
    this.muted = cfg.muted;
    this.masterVol = Math.max(0, Math.min(1, cfg.masterVolume / 100));
    this.sfxVol = Math.max(0, Math.min(1, cfg.sfxVolume / 100));
    this.ambientVol = Math.max(0, Math.min(1, cfg.ambientVolume / 100));
    this.syncGains();
  }

  public unlockOnGesture(): void {
    if (this.muted) return;
    this.ensureContext();
  }

  private syncGains(): void {
    if (!this.ctx || !this.masterGain || !this.sfxGain || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    const effectiveMaster = this.muted ? 0 : this.masterVol;
    this.masterGain.gain.setTargetAtTime(effectiveMaster, now, 0.025);
    this.sfxGain.gain.setTargetAtTime(this.sfxVol, now, 0.025);
    this.ambientGain.gain.setTargetAtTime(this.ambientVol, now, 0.04);

    if (this.muted || effectiveMaster <= 0.005 || this.ambientVol <= 0.005) {
      this.stopAmbientScheduler();
    } else if (this.ctx.state === 'running') {
      this.startAmbientScheduler();
    }
  }

  private ensureContext(forSfx = false): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.muted) return null;
    if (!forSfx && this.masterVol <= 0.005) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();

      this.sfxGain.connect(this.masterGain);
      this.ambientGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.syncGains();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().then(() => {
        this.syncGains();
      });
    } else {
      this.syncGains();
    }
    return this.ctx;
  }

  private startAmbientScheduler(): void {
    if (this.ambientTimer !== null || typeof window === 'undefined') return;
    // Gentle retro 8-bit river + server room harmonic pulse every 950ms
    const scale = [130.81, 164.81, 196.0, 220.0, 261.63, 196.0, 164.81, 146.83];
    const playStep = () => {
      if (!this.ctx || !this.ambientGain || this.muted || this.ambientVol <= 0.005 || this.masterVol <= 0.005) {
        return;
      }
      if (this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const freq = scale[this.ambientStep % scale.length];
      this.ambientStep++;

      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const noteGain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.055, now + 0.16);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.88);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(this.ambientGain);

      osc.start(now);
      osc.stop(now + 0.9);
    };

    playStep();
    this.ambientTimer = window.setInterval(playStep, 950);
  }

  private stopAmbientScheduler(): void {
    if (this.ambientTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  public playTestBeep(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [523.25, 783.99].forEach((freq, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.13);
    });
  }

  public playWaterBubble(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = 260 + Math.random() * 90;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.25, now + 0.085);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(baseFreq * 1.4, now + 0.045);
    osc2.frequency.exponentialRampToValueAtTime(baseFreq * 2.8, now + 0.11);

    gain2.gain.setValueAtTime(0.07, now + 0.045);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc2.connect(gain2);
    gain2.connect(this.sfxGain);
    osc2.start(now + 0.045);
    osc2.stop(now + 0.12);
  }

  public playSteamCool(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.22);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  public playHeatAlert(): void {
    const nowMs = performance.now();
    if (nowMs - this.lastAlertTime < 2800) return;
    this.lastAlertTime = nowMs;

    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const notes = [880, 620, 880];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.055, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.075);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.08);
    });
  }

  public playUpgradeFanfare(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  public playPrestigeFanfare(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playPrChime(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, i) => {
      const t = now + i * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.095, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  public playProtestAlert(): void {
    const nowMs = performance.now();
    if (nowMs - this.lastAlertTime < 3400) return;
    this.lastAlertTime = nowMs;

    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    [220, 185].forEach((freq, i) => {
      const t = now + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  public playGrassSlash(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.085);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  public playRockBreak(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [195, 130].forEach((freq, i) => {
      const t = now + i * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(68, t + 0.08);
      gain.gain.setValueAtTime(0.095, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  public playTreeChop(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [240, 175, 115].forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(70, t + 0.09);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  public playUiClick(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.045);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playShutdown(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const notes = [523.25, 392.0, 293.66, 196.0];
    notes.forEach((freq, i) => {
      const t = now + i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  public suspendAudio(): void {
    this.stopAmbientScheduler();
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend().catch(() => {
        // Ignore suspend errors
      });
    }
  }

  public resumeAudio(): void {
    if (this.muted) return;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().then(() => {
          this.syncGains();
        });
      } else {
        this.syncGains();
      }
    }
  }
}

export const retroAudio = new RetroAudioEngine();

