export type SoundCue = 'click' | 'levelUp' | 'hurt' | 'achievement' | 'boss';

type AudioWindow = Window & typeof globalThis & {
  webkitAudioContext?: typeof AudioContext;
};

const cueConfig: Record<SoundCue, { frequency: number; duration: number; gain: number }> = {
  click: { frequency: 520, duration: 0.045, gain: 0.025 },
  levelUp: { frequency: 880, duration: 0.14, gain: 0.045 },
  hurt: { frequency: 120, duration: 0.12, gain: 0.04 },
  achievement: { frequency: 1040, duration: 0.18, gain: 0.05 },
  boss: { frequency: 180, duration: 0.22, gain: 0.05 },
};

export class SoundManager {
  private context: AudioContext | null = null;
  private enabled = true;

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  play(cue: SoundCue): void {
    if (!this.enabled) {
      return;
    }

    const context = this.getContext();
    if (!context) {
      return;
    }

    void context.resume();
    const config = cueConfig[cue];
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;

    oscillator.type = cue === 'hurt' || cue === 'boss' ? 'sawtooth' : 'sine';
    oscillator.frequency.setValueAtTime(config.frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(config.frequency * 0.65, now + config.duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(config.gain, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + config.duration);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + config.duration + 0.03);
  }

  private getContext(): AudioContext | null {
    if (this.context) {
      return this.context;
    }
    const audioWindow = window as AudioWindow;
    const AudioContextCtor = audioWindow.AudioContext ?? audioWindow.webkitAudioContext;
    if (!AudioContextCtor) {
      return null;
    }
    this.context = new AudioContextCtor();
    return this.context;
  }
}
