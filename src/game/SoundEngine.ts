export class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  private playTone(freq: number, type: OscillatorType, duration: number) {
    if (this.muted || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playJump() { this.playTone(400, 'sine', 0.1); }
  playPoint() { this.playTone(800, 'square', 0.1); }
  playHit() { this.playTone(100, 'sawtooth', 0.2); }
  playGameOver() { this.playTone(200, 'sawtooth', 0.3); }
}
