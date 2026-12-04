class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.04,
    delay = 0,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Audio playback gracefully ignored in restricted environments
    }
  }

  public playStep(): void {
    const pitch = 140 + Math.random() * 24;
    this.playTone(pitch, 0.045, 'triangle', 0.025);
  }

  public playBlip(): void {
    const pitch = 520 + Math.random() * 60;
    this.playTone(pitch, 0.05, 'square', 0.022);
  }

  public playPickup(): void {
    this.playTone(523.25, 0.09, 'square', 0.04, 0);
    this.playTone(659.25, 0.09, 'square', 0.04, 0.08);
    this.playTone(783.99, 0.16, 'triangle', 0.05, 0.16);
  }

  public playDecree(): void {
    this.playTone(392.0, 0.12, 'triangle', 0.05, 0);
    this.playTone(493.88, 0.12, 'triangle', 0.05, 0.11);
    this.playTone(587.33, 0.14, 'triangle', 0.05, 0.22);
    this.playTone(783.99, 0.26, 'triangle', 0.06, 0.34);
  }

  public playUiClick(): void {
    this.playTone(440, 0.04, 'triangle', 0.025);
  }
}

export const retroAudio = new RetroAudioEngine();
