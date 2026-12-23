import type { ComicCue } from './comicAudio';

export interface AudioMixerConfig {
  muted: boolean;
  masterVolume: number; // 0..100
  sfxVolume: number; // 0..100
  ambientVolume: number; // 0..100
}

export type ComicVoiceCharacter =
  | 'kid'
  | 'robot'
  | 'rabbit'
  | 'parents'
  | 'villain'
  | 'tailor'
  | 'paco';

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientTimer: number | null = null;
  private ambientStep = 0;
  private ambientProfile={kind:'quiet' as 'quiet'|'river'|'rain'|'industrial',frequency:130,volume:0};
  private ambientNoise:AudioBuffer|null=null;
  public setAmbientProfile(profile:typeof this.ambientProfile):void { this.ambientProfile=profile; }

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
    // One bounded texture per interval; the existing mixer controls volume.
    const playStep = () => {
      const ctx=this.ctx, output=this.ambientGain, p=this.ambientProfile;
      if(!ctx||!output||this.muted||this.ambientVol<=.005||this.masterVol<=.005||ctx.state!=='running'||p.volume<=0)return;
      const now=ctx.currentTime;
      const filter=ctx.createBiquadFilter(),gain=ctx.createGain();
      filter.type='lowpass';filter.frequency.value=p.kind==='rain'?1000:p.kind==='river'?p.frequency*2:p.frequency*3;
      gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(p.volume,now+.17);gain.gain.exponentialRampToValueAtTime(.0001,now+.91);
      let source:AudioScheduledSourceNode;
      if(p.kind==='rain'||p.kind==='river'){
        if(!this.ambientNoise){
          this.ambientNoise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
          const samples=this.ambientNoise.getChannelData(0);
          let seed=1977;
          for(let i=0;i<samples.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;samples[i]=(seed/4294967296)*2-1;}
        }
        const noise=ctx.createBufferSource();noise.buffer=this.ambientNoise;source=noise;
      }else{
        const osc=ctx.createOscillator();osc.type=p.kind==='industrial'?'triangle':'sine';osc.frequency.value=p.frequency;source=osc;
      }
      source.connect(filter);filter.connect(gain);gain.connect(output);
      source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
      source.start(now);source.stop(now+.94);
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

  private leftStep = false;
  public footstep(grass:boolean) {
    const ctx=this.ctx;
    if(this.muted||!ctx||ctx.state!=='running'||!this.sfxGain)return;
    this.leftStep=!this.leftStep;
    const duration=grass?.088:.064;
    const samples=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate);
    const data=samples.getChannelData(0);
    for(let i=0;i<data.length;i++){
      const t=i/ctx.sampleRate;
      data[i]=(Math.random()-.5 + .32*Math.sin(2*Math.PI*(this.leftStep?132:115)*t))*Math.min(1,t*500)*Math.exp(-44*t);
    }
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    src.buffer=samples;filter.frequency.value=grass?2300:950;gain.gain.value=grass?.082:.115;
    src.connect(filter).connect(gain).connect(this.sfxGain);src.start();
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

  public playWaterBubble(fill=0): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    // Short mechanical stroke, one per successful collection; no idle loop.
    const stroke = ctx.createOscillator();
    const strokeGain = ctx.createGain();
    stroke.type = 'triangle';
    stroke.frequency.setValueAtTime(145, now);
    stroke.frequency.exponentialRampToValueAtTime(65, now + .08);
    strokeGain.gain.setValueAtTime(.045, now);
    strokeGain.gain.exponentialRampToValueAtTime(.001, now + .09);
    stroke.connect(strokeGain);
    strokeGain.connect(this.sfxGain);
    stroke.start(now);
    stroke.stop(now + .1);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = [246.94,277.18,329.63,369.99,440][Math.max(0,Math.min(4,Math.floor(fill*4)))];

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

  // Separate the short coin attack from the hiss. A resolution is only played
  // on a completed load, not while standing on a server or receiving idle income.
  public playDeposit(empty:boolean, milestone=0):void {
    const ctx=this.ensureContext(true);
    if(!ctx||!this.sfxGain||this.sfxVol===0||this.masterVol===0)return;
    const base=milestone ? 523.25*Math.pow(2,milestone/200) : 440;
    const notes=milestone?[1,1.25,1.5,2]:empty?[1.5,2]:[1];
    const start=ctx.currentTime;
    notes.forEach((ratio,i)=>{
      const t=start+i*(milestone?.068:.046);
      const tone=ctx.createOscillator(),gain=ctx.createGain();
      tone.type='sine';
      tone.frequency.value=base*ratio;
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(milestone?.062:.043,t+.005);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.155);
      tone.connect(gain).connect(this.sfxGain!);
      tone.start(t);tone.stop(t+.16);
    });
  }

  private steamNoise?:AudioBuffer;
  public playSteamCool(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    if(!this.steamNoise){
      const bufferSize = Math.floor(ctx.sampleRate * 0.22);
      this.steamNoise = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = this.steamNoise.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
    }

    const noise = ctx.createBufferSource();
    noise.buffer = this.steamNoise;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.22);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.095, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  public playServerNotice():void {
    const ctx=this.ensureContext(true);
    if(!ctx||!this.sfxGain)return;
    const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(440,t);osc.frequency.linearRampToValueAtTime(330,t+.12);
    gain.gain.setValueAtTime(.035,t);gain.gain.exponentialRampToValueAtTime(.001,t+.18);
    osc.connect(gain);gain.connect(this.sfxGain);osc.onended=()=>{osc.disconnect();gain.disconnect();};osc.start(t);osc.stop(t+.19);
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

  public playPanelAction(kind: 'construction' | 'hardware' | 'cooling' | 'tank' | 'purchase'): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const patterns: Record<typeof kind, number[]> = {
      construction: [110, 82, 165, 330], hardware: [220, 440, 660],
      cooling: [170, 240, 320], tank: [360, 220, 480], purchase: [784, 1047]
    };
    patterns[kind].forEach((freq, i) => {
      const t = ctx.currentTime + i * .085;
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = kind === 'construction' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * (kind === 'cooling' ? 1.25 : .78), t + .12);
      gain.gain.setValueAtTime(.001, t);
      gain.gain.linearRampToValueAtTime(.085, t + .008);
      gain.gain.exponentialRampToValueAtTime(.001, t + .15);
      osc.connect(gain); gain.connect(this.sfxGain!); osc.start(t); osc.stop(t + .16);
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

  public phoneSound(kind:'ring'|'lucas'|'solis'|'hero'):void {
    const ctx=this.ensureContext(true);
    if(!ctx||!this.sfxGain)return;
    const ring=kind==='ring';
    const tones=ring?[660,880,660,880]:[kind==='solis'?520:kind==='lucas'?390:320];
    tones.forEach((freq,i)=>{
      const t=ctx.currentTime+i*.105,osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.type=ring?'sine':'triangle';
      osc.frequency.setValueAtTime(freq,t);
      osc.frequency.exponentialRampToValueAtTime(freq*(ring?1.04:.72),t+.035);
      gain.gain.setValueAtTime(.001,t);
      gain.gain.linearRampToValueAtTime(ring?.105:.045,t+.004);
      gain.gain.exponentialRampToValueAtTime(.001,t+(ring?.1:.036));
      osc.connect(gain);gain.connect(this.sfxGain!);osc.start(t);osc.stop(t+(ring?.11:.04));
    });
  }

  // The fishing boat keys its radio; the exposed bell strikes once
  // at each end of its swing. Both use the normal SFX bus, never the music volume.
  public playLakeSignal(kind:'paco'|'bell'):void {
    const ctx=this.ensureContext(true);
    if(!ctx||!this.sfxGain)return;
    const bell=kind==='bell';
    const now=ctx.currentTime;
    for(const delay of bell?[0]:[0,.13]){
      const start=now+delay;
      const tones=bell?[[493,.075,1.22],[996,.03,.72],[1351,.022,.45]]:[[delay?885:660,.046,.1]];
      for(const [hz,level,duration] of tones){
        const osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.type=bell?'sine':'triangle';
        osc.frequency.setValueAtTime(hz,start);
        gain.gain.setValueAtTime(.0001,start);
        gain.gain.linearRampToValueAtTime(level,start+.008);
        gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
        osc.connect(gain);gain.connect(this.sfxGain);
        osc.start(start);osc.stop(start+duration+.01);
        osc.onended=()=>{osc.disconnect();gain.disconnect()};
      }
    }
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


  private arrivalMotor: {osc: OscillatorNode; gain: GainNode; filter: BiquadFilterNode} | null = null;
  /** Continuous motor controlled by the same speed and distance as the animation. */
  public updateArrivalMotor(speed: number, presence: number): void {
    if (presence <= 0 || this.muted) { this.stopArrivalMotor(); return; }
    const ctx = this.arrivalMotor ? this.ctx : this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    if (!this.arrivalMotor) {
      const osc=ctx.createOscillator(), gain=ctx.createGain(), filter=ctx.createBiquadFilter();
      osc.type='sawtooth'; filter.type='lowpass'; gain.gain.value=0;
      osc.connect(filter); filter.connect(gain); gain.connect(this.sfxGain);
      osc.start(); this.arrivalMotor={osc,gain,filter};
    }
    const rev=Math.min(1,Math.max(0,speed/150)), now=ctx.currentTime;
    const {osc,gain,filter}=this.arrivalMotor;
    osc.frequency.setTargetAtTime(36+rev*35,now,.08);
    filter.frequency.setTargetAtTime(110+rev*155,now,.08);
    gain.gain.setTargetAtTime((.035+rev*.055)*Math.min(1,presence),now,.08);
  }

  public stopArrivalMotor(): void {
    const motor=this.arrivalMotor;
    if (!motor || !this.ctx) return;
    this.arrivalMotor=null;
    const now=this.ctx.currentTime;
    motor.gain.gain.setTargetAtTime(0,now,.025);
    motor.osc.onended=()=>{motor.osc.disconnect();motor.filter.disconnect();motor.gain.disconnect();};
    motor.osc.stop(now+.15);
  }

  /** Original synthetic foley, through the existing SFX mixer. Each source self-terminates. */
  public playComicCue(cue: ComicCue): void {
    if (cue === 'bus-engine') return this.playBusEngineChug();
    if (cue === 'bus-brake') return this.playBusAirBrake();
    if (cue === 'explosion') return this.playComicRobotExplosion();
    if (cue === 'thunder') return this.playComicThunder();
    if (cue === 'crayon') return this.playCrayonCrossOff();
    if (cue === 'villain') return this.playComicVillainChord();
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const out = this.sfxGain;
    const now = ctx.currentTime;
    const tone = (from:number,to:number,dur:number,vol:number,offset=0,type:OscillatorType='triangle')=>{
      const t=now+offset, osc=ctx.createOscillator(), g=ctx.createGain();
      osc.type=type; osc.frequency.setValueAtTime(from,t);
      osc.frequency.exponentialRampToValueAtTime(to,t+dur);
      g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.008);
      g.gain.exponentialRampToValueAtTime(.001,t+dur);
      osc.connect(g);g.connect(out);osc.start(t);osc.stop(t+dur+.01);
    };
    const noise = (from:number,to:number,dur:number,vol:number,offset=0)=>{
      const t=now+offset, buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*dur),ctx.sampleRate);
      const data=buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      const src=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), gain=ctx.createGain();
      src.buffer=buf;filter.type='bandpass';filter.Q.value=.8;
      filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+dur);
      gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(vol,t+.008);
      gain.gain.exponentialRampToValueAtTime(.001,t+dur);
      src.connect(filter);filter.connect(gain);gain.connect(out);src.start(t);
    };
    switch(cue){
      case 'river': noise(1200,550,1.4,.045);tone(2350,1900,.12,.025,.20,'sine');tone(1800,2500,.13,.025,.38,'sine');break;
      case 'robot-beep': tone(540,820,.11,.075);tone(880,660,.13,.075,.15,'square');break;
      case 'whoosh': noise(260,3100,.26,.13);break;
      case 'kick': noise(1850,250,.16,.20);tone(160,45,.13,.12);tone(450,890,.20,.05,.1);break;
      case 'splash': noise(3400,450,.46,.14);tone(180,90,.18,.055);tone(380,200,.12,.04,.15,'sine');break;
      case 'tv': noise(3100,1700,.42,.065);tone(110,106,.42,.025,0,'sine');break;
      case 'idea': tone(523,784,.13,.06);tone(784,1047,.23,.07,.13,'sine');break;
      case 'register': noise(1500,700,.09,.08);tone(1047,1047,.23,.08,.08,'sine');tone(1568,1568,.17,.045,.12,'sine');break;
      case 'bus': tone(94,49,.70,.07,0,'sawtooth');noise(1800,550,.45,.08,.35);break;
      case 'bus-door': noise(1400,380,.22,.045);tone(180,100,.14,.04,.08);break;
      case 'fabric': noise(1900,420,.24,.034);noise(850,420,.13,.018,.16);break;
      case 'footstep': noise(750,180,.09,.035);tone(105,65,.07,.018);break;
      case 'bucket': tone(510,330,.22,.07,0,'triangle');tone(920,680,.10,.035,.15,'sine');break;
    }
  }

  public playComicPanelFlip(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.065);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playCrayonCrossOff(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const strokes: [number, number, number][] = [
      [260, 440, 0],
      [340, 560, 0.06],
      [480, 740, 0.12],
    ];
    strokes.forEach(([f0, f1, off]) => {
      const t = now + off;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f1, t + 0.05);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.06);
    });
  }

  /** Short, speaker-specific text blip, through the normal effects volume. */
  public playComicTyping(character: ComicVoiceCharacter | 'narrator'): void {
    const ctx=this.ensureContext(true);
    if(!ctx||!this.sfxGain)return;
    const now=ctx.currentTime;
    const pitch=character==='robot'?650:character==='rabbit'?510:character==='kid'?420:character==='villain'?210:character==='parents'?285:character==='tailor'?330:260;
    const osc=ctx.createOscillator(), gain=ctx.createGain();
    osc.type=character==='robot'?'square':'triangle';
    osc.frequency.setValueAtTime(pitch*(.95+Math.random()*.1),now);
    osc.frequency.exponentialRampToValueAtTime(pitch*.82,now+.035);
    gain.gain.setValueAtTime(.001,now);
    gain.gain.linearRampToValueAtTime(.025,now+.005);
    gain.gain.exponentialRampToValueAtTime(.001,now+.045);
    osc.connect(gain);gain.connect(this.sfxGain);osc.start(now);osc.stop(now+.05);
    osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }

  public playComicVoice(character: ComicVoiceCharacter): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    if (character === 'robot') {
      // Electronic servo & data chirp bursts
      const bleeps: [number, number, number][] = [
        [620, 980, 0],
        [440, 440, 0.065],
        [1160, 780, 0.13],
        [520, 1240, 0.195],
        [880, 660, 0.27],
      ];
      bleeps.forEach(([f0, f1, off]) => {
        const t = now + off;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(f0, t);
        if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, t + 0.05);
        gain.gain.setValueAtTime(0.065, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.058);
        osc.connect(gain);
        gain.connect(this.sfxGain!);
        osc.start(t);
        osc.stop(t + 0.062);
      });
      return;
    }

    if (character === 'rabbit') {
      // Tiny sniff noise + mischievous high furry squeaks
      const bufLen = Math.floor(ctx.sampleRate * 0.07);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2200, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.08, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.sfxGain);
      noise.start(now);

      [980, 1340, 1120, 1520].forEach((freq, idx) => {
        const t = now + 0.07 + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.24, t + 0.04);
        gain.gain.setValueAtTime(0.09, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.048);
        osc.connect(gain);
        gain.connect(this.sfxGain!);
        osc.start(t);
        osc.stop(t + 0.05);
      });
      return;
    }

    if (character === 'kid') {
      // Youthful expressive mumble ("murmullo del niño")
      const syllables: [number, number, number][] = [
        [330, 390, 0],
        [410, 355, 0.065],
        [370, 445, 0.135],
        [430, 380, 0.21],
        [395, 460, 0.28],
      ];
      syllables.forEach(([f0, f1, off]) => {
        const t = now + off;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.linearRampToValueAtTime(f1, t + 0.052);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1100, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain!);
        osc.start(t);
        osc.stop(t + 0.065);
      });
      return;
    }

    if (character === 'parents') {
      // Deadpan sighing parent murmur
      const syllables: [number, number, number][] = [
        [185, 165, 0],
        [172, 154, 0.1],
        [160, 142, 0.2],
        [148, 128, 0.3],
      ];
      syllables.forEach(([f0, f1, off]) => {
        const t = now + off;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.linearRampToValueAtTime(f1, t + 0.08);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(640, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.095, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain!);
        osc.start(t);
        osc.stop(t + 0.095);
      });
      return;
    }

    if (character === 'tailor') {
      // Peppy boutique tailor chatter
      [420, 520, 460, 580, 640].forEach((freq, idx) => {
        const t = now + idx * 0.058;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.linearRampToValueAtTime(freq * 1.1, t + 0.045);
        gain.gain.setValueAtTime(0.085, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.052);
        osc.connect(gain);
        gain.connect(this.sfxGain!);
        osc.start(t);
        osc.stop(t + 0.056);
      });
      return;
    }

    if (character === 'paco') {
      // Warm folksy fisherman murmur
      const syllables: [number, number, number][] = [
        [205, 232, 0],
        [242, 212, 0.08],
        [196, 224, 0.16],
        [218, 192, 0.24],
      ];
      syllables.forEach(([f0, f1, off]) => {
        const t = now + off;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.linearRampToValueAtTime(f1, t + 0.065);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(760, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.105, t + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.074);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain!);
        osc.start(t);
        osc.stop(t + 0.08);
      });
      return;
    }

    // 'villain' (Adult CEO): deep smug corporate baritone murmur
    const villainSyllables: [number, number, number][] = [
      [142, 162, 0],
      [155, 134, 0.085],
      [130, 148, 0.17],
      [146, 176, 0.255],
    ];
    villainSyllables.forEach(([f0, f1, off]) => {
      const t = now + off;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.linearRampToValueAtTime(f1, t + 0.072);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(540, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.085);
    });
  }

  public playComicRobotExplosion(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // 1. Classic 4-note Windows-style shutdown chime, remixed & glitched as the robot shorts out
    const shutdownNotes: [number, number, number][] = [
      [830.61, 0.0, 0.18],   // G#5
      [622.25, 0.18, 0.18],  // D#5
      [415.30, 0.36, 0.18],  // G#4
      [466.16, 0.54, 0.26],  // A#4
    ];
    shutdownNotes.forEach(([freq, offset, dur]) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc2.frequency.setValueAtTime(freq * 0.5, t);
      gain.gain.setValueAtTime(0.095, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc2.start(t);
      osc.stop(t + dur + 0.02);
      osc2.stop(t + dur + 0.02);
    });

    // 2. Remix glitch stutter & pitch-melt + comedic mega-boom
    [466.16, 466.16, 311.13, 185.0].forEach((freq, idx) => {
      const t = now + 0.80 + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(55, freq * 0.45), t + 0.07);
      gain.gain.setValueAtTime(0.075, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.085);
    });

    const bufLen = Math.floor(ctx.sampleRate * 0.55);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 1.25);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1850, now + 0.95);
    filter.frequency.exponentialRampToValueAtTime(110, now + 1.48);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.2, now + 0.95);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.sfxGain);
    noise.start(now + 0.95);
  }

  public playComicVillainChord(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const steps: [number, number][] = [
      [196.0, 0],
      [233.08, 0.11],
      [293.66, 0.22],
      [146.83, 0.34],
    ];
    steps.forEach(([freq, offset]) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playComicThunder(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // 1. Sharp initial lightning crackle snap
    const snapLen = Math.floor(ctx.sampleRate * 0.14);
    const snapBuf = ctx.createBuffer(1, snapLen, ctx.sampleRate);
    const snapData = snapBuf.getChannelData(0);
    for (let i = 0; i < snapLen; i++) {
      snapData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / snapLen, 2.2);
    }
    const snapSrc = ctx.createBufferSource();
    snapSrc.buffer = snapBuf;
    const snapHp = ctx.createBiquadFilter();
    snapHp.type = 'bandpass';
    snapHp.frequency.setValueAtTime(1650, now);
    snapHp.Q.setValueAtTime(0.8, now);
    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.24, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    snapSrc.connect(snapHp);
    snapHp.connect(snapGain);
    snapGain.connect(this.sfxGain);
    snapSrc.start(now);

    // 2. Deep brown-noise rolling thunderclap with secondary echo peaks
    const dur = 2.5;
    const bufLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufLen; i++) {
      const tSec = i / ctx.sampleRate;
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      // Multi-peaked realistic thunder envelope (main boom + rolling echoes)
      const peak1 = Math.exp(-Math.pow((tSec - 0.1) / 0.18, 2));
      const peak2 = 0.72 * Math.exp(-Math.pow((tSec - 0.58) / 0.28, 2));
      const peak3 = 0.45 * Math.exp(-Math.pow((tSec - 1.15) / 0.36, 2));
      const tail = Math.max(0, 1 - tSec / dur);
      const env = Math.min(1, peak1 + peak2 + peak3 + 0.18 * tail * tail);
      data[i] = Math.max(-1, Math.min(1, lastOut * 5.2 * env * tail));
    }
    const thunderSrc = ctx.createBufferSource();
    thunderSrc.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(680, now);
    lp.frequency.exponentialRampToValueAtTime(175, now + 0.55);
    lp.frequency.exponentialRampToValueAtTime(75, now + dur);
    const thunderGain = ctx.createGain();
    thunderGain.gain.setValueAtTime(0.45, now);
    thunderGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    thunderSrc.connect(lp);
    lp.connect(thunderGain);
    thunderGain.connect(this.sfxGain);
    thunderSrc.start(now);

    // 3. Sub-bass pressure thump
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(68, now + 0.03);
    subOsc.frequency.exponentialRampToValueAtTime(26, now + 0.75);
    subGain.gain.setValueAtTime(0.24, now + 0.03);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
    subOsc.connect(subGain);
    subGain.connect(this.sfxGain);
    subOsc.start(now + 0.03);
    subOsc.stop(now + 0.8);
  }

  public playBusEngineChug(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(52, now);
    osc.frequency.setValueAtTime(48, now + 0.09);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(220, now);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playBusAirBrake(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // 1. Low diesel brake downshift groan
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(98, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.62);
    oscGain.gain.setValueAtTime(0.09, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(oscGain);
    oscGain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.68);

    // 2. Pneumatic air-brake hiss ("¡PSSSHHH!")
    const len = Math.floor(ctx.sampleRate * 0.55);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.3);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2800, now + 0.28);
    bp.Q.setValueAtTime(0.9, now + 0.28);
    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.001, now);
    airGain.gain.linearRampToValueAtTime(0.22, now + 0.34);
    airGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    src.connect(bp);
    bp.connect(airGain);
    airGain.connect(this.sfxGain);
    src.start(now + 0.26);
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

