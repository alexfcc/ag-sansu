import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AudioService {
  private audioCtx: AudioContext | null = null;
  public readonly isMuted = signal<boolean>(false);

  private initAudio(): void {
    if (this.isMuted()) return;
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public toggleMute(): boolean {
    const nextState = !this.isMuted();
    this.isMuted.set(nextState);
    return nextState;
  }

  private playTone(freq: number, type: OscillatorType, duration: number, delay = 0, volume = 0.2): void {
    if (this.isMuted()) return;
    this.initAudio();
    if (!this.audioCtx) return;

    setTimeout(() => {
      try {
        if (!this.audioCtx) return;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);

        gain.gain.setValueAtTime(volume, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start();
        osc.stop(this.audioCtx.currentTime + duration);
      } catch {
        // Ignore audio playback errors if user hasn't interacted yet
      }
    }, delay * 1000);
  }

  /** テンキーやボタンを押したときの小気味よいクリック音 */
  public playClickSound(): void {
    this.playTone(580, 'sine', 0.04, 0, 0.08);
  }

  /** 正解音（ピロリン♪） */
  public playCorrectSound(): void {
    this.playTone(659.25, 'sine', 0.12, 0, 0.25);    // E5
    this.playTone(880.00, 'sine', 0.25, 0.08, 0.25); // A5
  }

  /** 不正解音（ブブー） */
  public playWrongSound(): void {
    this.playTone(220, 'triangle', 0.18, 0, 0.22);
    this.playTone(180, 'triangle', 0.22, 0.1, 0.22);
  }

  /** 満点クリア時のファンファーレ♪ */
  public playFanfareSound(): void {
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      this.playTone(freq, 'triangle', 0.35, i * 0.12, 0.25);
    });
  }

  /** 惜しいクリア時のジングル */
  public playGoodJobSound(): void {
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, i) => {
      this.playTone(freq, 'sine', 0.25, i * 0.1, 0.2);
    });
  }
}
