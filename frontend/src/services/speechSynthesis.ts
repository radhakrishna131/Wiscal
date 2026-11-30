import { LanguageCode } from '../types';
import { LANGUAGE_SPEECH_MAP } from './speechRecognition';

export class TextToSpeechService {
  private synth: SpeechSynthesis | null = null;
  private audioCtx: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  // Play pleasant notification chime using Web Audio API
  public playChime(type: 'success' | 'alert' | 'reminder' = 'success'): void {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      if (!this.audioCtx) {
        this.audioCtx = new AudioContextClass();
      }

      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      if (type === 'reminder') {
        // Two-tone alert chime (E5 -> G#5)
        osc.frequency.setValueAtTime(659.25, now);
        osc.frequency.setValueAtTime(830.61, now + 0.15);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
      } else {
        // Soft positive chime (C5 -> G5)
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(783.99, now + 0.12);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
      }
    } catch (e) {
      // AudioContext may be blocked before user gesture
    }
  }

  public speak(text: string, language: LanguageCode = 'en', speed: number = 1.0): Promise<void> {
    return new Promise((resolve) => {
      // Play chime first
      this.playChime('success');

      if (!this.synth || !text) {
        resolve();
        return;
      }

      // Cancel previous utterances
      this.synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      const bcp47 = LANGUAGE_SPEECH_MAP[language] || 'en-IN';
      utterance.lang = bcp47;
      utterance.rate = Math.max(0.7, Math.min(1.5, speed || 1.0));
      utterance.pitch = 1.0;

      // Try finding a matching language voice
      const voices = this.synth.getVoices();
      const matchingVoice = voices.find(v => v.lang === bcp47 || v.lang.startsWith(language));
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();

      // Timeout safety: in some browsers onend doesn't fire if muted
      setTimeout(() => resolve(), 7000);

      this.synth.speak(utterance);
    });
  }

  public stop(): void {
    if (this.synth) {
      this.synth.cancel();
    }
  }
}

export const ttsService = new TextToSpeechService();
