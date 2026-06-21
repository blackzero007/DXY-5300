class AudioManager {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private volume: number = 0.7;
  private muted: boolean = false;
  private lastMoveSoundTime: number = 0;
  private moveSoundThrottle: number = 80;

  private init(): void {
    if (this.audioContext) return;
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.audioContext.createGain();
    this.masterGain.connect(this.audioContext.destination);
    this.masterGain.gain.value = this.muted ? 0 : this.volume;
  }

  private ensureContext(): void {
    if (!this.audioContext) {
      this.init();
    }
    if (this.audioContext?.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && !this.muted) {
      this.masterGain.gain.setValueAtTime(this.volume, this.audioContext?.currentTime || 0);
    }
  }

  getVolume(): number {
    return this.volume;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(
        muted ? 0 : this.volume,
        this.audioContext?.currentTime || 0
      );
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  playMove(): void {
    const now = Date.now();
    if (now - this.lastMoveSoundTime < this.moveSoundThrottle) return;
    this.lastMoveSoundTime = now;

    this.ensureContext();
    if (!this.audioContext || !this.masterGain) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, this.audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(659.25, this.audioContext.currentTime + 0.03);

    gain.gain.setValueAtTime(0.15, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.08);

    osc.start(this.audioContext.currentTime);
    osc.stop(this.audioContext.currentTime + 0.08);
  }

  playVictory(): void {
    this.ensureContext();
    if (!this.audioContext || !this.masterGain) return;

    const notes = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50];
    const startTime = this.audioContext.currentTime;

    notes.forEach((freq, i) => {
      const osc = this.audioContext!.createOscillator();
      const gain = this.audioContext!.createGain();

      osc.connect(gain);
      gain.connect(this.masterGain!);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime + i * 0.12);

      gain.gain.setValueAtTime(0, startTime + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.25, startTime + i * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + i * 0.12 + 0.25);

      osc.start(startTime + i * 0.12);
      osc.stop(startTime + i * 0.12 + 0.25);
    });

    setTimeout(() => {
      const osc = this.audioContext!.createOscillator();
      const gain = this.audioContext!.createGain();
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1046.50, this.audioContext!.currentTime);
      osc.frequency.exponentialRampToValueAtTime(523.25, this.audioContext!.currentTime + 0.5);
      gain.gain.setValueAtTime(0.3, this.audioContext!.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext!.currentTime + 0.5);
      osc.start(this.audioContext!.currentTime);
      osc.stop(this.audioContext!.currentTime + 0.5);
    }, 750);
  }

  playClick(): void {
    this.ensureContext();
    if (!this.audioContext || !this.masterGain) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.type = 'square';
    osc.frequency.setValueAtTime(440, this.audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, this.audioContext.currentTime + 0.01);

    gain.gain.setValueAtTime(0.1, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.05);

    osc.start(this.audioContext.currentTime);
    osc.stop(this.audioContext.currentTime + 0.05);
  }

  playCountdown(): void {
    this.ensureContext();
    if (!this.audioContext || !this.masterGain) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, this.audioContext.currentTime);

    gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.15);

    osc.start(this.audioContext.currentTime);
    osc.stop(this.audioContext.currentTime + 0.15);
  }

  playTimeWarning(): void {
    this.ensureContext();
    if (!this.audioContext || !this.masterGain) return;

    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        if (!this.audioContext || !this.masterGain) return;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(660, this.audioContext.currentTime);
        gain.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);
        osc.start(this.audioContext.currentTime);
        osc.stop(this.audioContext.currentTime + 0.1);
      }, i * 150);
    }
  }
}

export const audioManager = new AudioManager();
