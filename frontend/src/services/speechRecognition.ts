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

  public isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    return Boolean(SpeechRecognition);
  }

  public startListening(options: SpeechRecognitionOptions): void {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      if (options.onError) {
        options.onError('Browser Speech Recognition is not supported in this browser. Please use Chrome/Edge or tap any sample phrase / type below.');
      }
      return;
    }

    // Abort and cleanly tear down any previous instance
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch (e) {
        // ignore
      }
      this.recognition = null;
      this.isListening = false;
    }

    try {
      // Create a fresh instance for every session to avoid WebKit InvalidStateError
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      const bcp47 = LANGUAGE_SPEECH_MAP[options.language] || 'en-IN';
      recognition.lang = bcp47;

      recognition.onstart = () => {
        this.isListening = true;
        if (options.onStart) options.onStart();
      };

      recognition.onresult = (event: any) => {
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

      recognition.onerror = (event: any) => {
        this.isListening = false;
        let errorMsg = 'Could not capture speech. Please check microphone permission and speak again.';
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          errorMsg = 'Microphone permission was denied. Please allow microphone access in your browser URL bar.';
        } else if (event.error === 'no-speech') {
          errorMsg = 'No speech detected. Please tap the microphone and speak again.';
        } else if (event.error === 'network') {
          errorMsg = 'Speech network error (Google Speech API requires internet). You can still tap sample phrases or type.';
        }

        if (options.onError) {
          options.onError(errorMsg);
        }
      };

      recognition.onend = () => {
        this.isListening = false;
        if (options.onEnd) options.onEnd();
      };

      this.recognition = recognition;
      recognition.start();
    } catch (err: any) {
      this.isListening = false;
      if (options.onError) {
        options.onError(`Failed to start recording: ${err.message}`);
      }
    }
  }

  public stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        try {
          this.recognition.abort();
        } catch (e2) {}
      }
      this.recognition = null;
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
