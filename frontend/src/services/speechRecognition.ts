import { LanguageCode } from '../types';

export const LANGUAGE_SPEECH_MAP: Record<LanguageCode, string> = {
  te: 'te-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  en: 'en-IN'
};

export interface SpeechRecognitionOptions {
  language: LanguageCode;
  onStart?: () => void;
  onResult?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
}

export class SpeechRecognitionService {
  private recognition: any = null;
  private isListening: boolean = false;

  constructor() {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.maxAlternatives = 1;
    }
  }

  public isSupported(): boolean {
    return this.recognition !== null;
  }

  public startListening(options: SpeechRecognitionOptions): void {
    if (!this.recognition) {
      if (options.onError) {
        options.onError('Browser Speech Recognition is not supported in this browser. You can type or use the voice demo samples.');
      }
      return;
    }

    if (this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        // ignore
      }
    }

    const bcp47 = LANGUAGE_SPEECH_MAP[options.language] || 'en-IN';
    this.recognition.lang = bcp47;

    this.recognition.onstart = () => {
      this.isListening = true;
      if (options.onStart) options.onStart();
    };

    this.recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        if (item.isFinal) {
          final += item[0].transcript;
        } else {
          interim += item[0].transcript;
        }
      }

      const text = final || interim;
      if (options.onResult && text.trim()) {
        options.onResult(text, Boolean(final));
      }
    };

    this.recognition.onerror = (event: any) => {
      this.isListening = false;
      let errorMsg = 'Could not capture speech. Please check microphone permission and speak again.';
      if (event.error === 'not-allowed') {
        errorMsg = 'Microphone permission was denied. Please allow microphone access in your browser settings.';
      } else if (event.error === 'no-speech') {
        errorMsg = 'No speech detected. Please tap the microphone and speak again.';
      } else if (event.error === 'network') {
        errorMsg = 'Speech network error. You can still use the sample phrases or type.';
      }

      if (options.onError) {
        options.onError(errorMsg);
      }
    };

    this.recognition.onend = () => {
      this.isListening = false;
      if (options.onEnd) options.onEnd();
    };

    try {
      this.recognition.start();
    } catch (err: any) {
      this.isListening = false;
      if (options.onError) {
        options.onError(`Failed to start recording: ${err.message}`);
      }
    }
  }

  public stopListening(): void {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        // ignore
      }
      this.isListening = false;
    }
  }
}

export const speechService = new SpeechRecognitionService();

// Quick voice demo samples for instant one-click testing
export const DEMO_VOICE_SAMPLES = [
  {
    language: 'te',
    label: 'Telugu: Dengue History',
    text: 'Naku last year dengue fever vachindi. Hospital lo treatment teesukunna.'
  },
  {
    language: 'te',
    label: 'Telugu: Medication Record',
    text: 'Eroju podduna 8 ki BP tablet Telmisartan 40mg vesukunna.'
  },
  {
    language: 'te',
    label: 'Telugu: Voice Search',
    text: 'Naku mundu eppudaina dengue vachinda?'
  },
  {
    language: 'hi',
    label: 'Hindi: Medication Record',
    text: 'Mujhe kal fever tha. Maine morning 8 baje Paracetamol tablet li.'
  },
  {
    language: 'en',
    label: 'English: Voice Reminder',
    text: 'Remind me every morning at 8 AM to take my medicine.'
  },
  {
    language: 'en',
    label: 'English: Search History',
    text: 'What medicine did I take today?'
  }
];
