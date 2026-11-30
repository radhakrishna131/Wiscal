import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useActiveProfile } from '../../contexts/ActiveProfileContext';
import { useAccessibility } from '../../contexts/AccessibilityContext';
import { speechService, DEMO_VOICE_SAMPLES } from '../../services/speechRecognition';
import { ttsService } from '../../services/speechSynthesis';
import { api } from '../../services/api';
import { VoiceAssistantResponse, VoiceAssistantExtractedData } from '../../types';
import { WaveformVisualizer } from './WaveformVisualizer';
import { ConfirmationCard } from './ConfirmationCard';
import { Mic, MicOff, X, AlertTriangle, Check, Volume2, Sparkles, Send } from 'lucide-react';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (result: any) => void;
  initialMode?: 'default' | 'search';
}

type AssistantState = 'IDLE' | 'LISTENING' | 'PROCESSING' | 'CONFIRMING' | 'SEARCH_RESULT' | 'SUCCESS' | 'ERROR';

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialMode = 'default'
}) => {
  const { t, language } = useLanguage();
  const { activeProfile } = useActiveProfile();
  const { ttsSpeed } = useAccessibility();

  const [state, setState] = useState<AssistantState>('IDLE');
  const [transcript, setTranscript] = useState<string>('');
  const [manualInput, setManualInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [parsedResponse, setParsedResponse] = useState<VoiceAssistantResponse | null>(null);
  const [searchResult, setSearchResult] = useState<any | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [spokenFeedbackText, setSpokenFeedbackText] = useState<string>('');
  
  // Ref to always track latest transcript without stale closures
  const transcriptRef = useRef<string>('');
  const isSpeechSupported = speechService.isSupported();

  // Reset when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setState('IDLE');
      setTranscript('');
      transcriptRef.current = '';
      setManualInput('');
      setErrorMsg(null);
      setParsedResponse(null);
      setSearchResult(null);
    } else {
      speechService.stopListening();
      ttsService.stop();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Handle Speech Recognition trigger
  const handleStartListening = () => {
    setErrorMsg(null);
    transcriptRef.current = '';
    setTranscript('');
    setState('LISTENING');

    speechService.startListening({
      language: activeProfile?.preferred_language || language,
      onStart: () => {
        setState('LISTENING');
      },
      onResult: (text: string, isFinal: boolean) => {
        transcriptRef.current = text;
        setTranscript(text);
        if (isFinal && text.trim()) {
          speechService.stopListening();
          handleProcessTranscript(text);
        }
      },
      onError: (err: string) => {
        setErrorMsg(err);
        setState('ERROR');
      },
      onEnd: () => {
        const textHeard = transcriptRef.current.trim();
        if (textHeard) {
          handleProcessTranscript(textHeard);
        } else {
          setState('IDLE');
        }
      }
    });
  };

  const handleStopListening = () => {
    speechService.stopListening();
    const textHeard = transcriptRef.current.trim() || transcript.trim();
    if (textHeard) {
      handleProcessTranscript(textHeard);
    } else {
      setState('IDLE');
    }
  };

  // Process text or speech through backend NLP
  const handleProcessTranscript = async (textToProcess: string) => {
    if (!textToProcess || !textToProcess.trim()) return;

    try {
      setState('PROCESSING');
      speechService.stopListening();

      const langToUse = activeProfile?.preferred_language || language;
      const res: VoiceAssistantResponse = await api.processVoice({
        transcript: textToProcess.trim(),
        preferred_language: langToUse,
        profile_id: activeProfile?.id
      });

      setParsedResponse(res);

      if (res.intent === 'SEARCH_HEALTH') {
        // Direct execution for health search queries
        const searchRes = await api.searchHealthRecords({
          query: textToProcess.trim(),
          profile_id: activeProfile?.id,
          language: langToUse
        });
        setSearchResult(searchRes);
        setState('SEARCH_RESULT');
        // Speak answer
        ttsService.speak(searchRes.spoken_answer, langToUse, ttsSpeed);
      } else {
        // Show confirmation card for clinical safety
        setState('CONFIRMING');
      }
    } catch (err: any) {
      console.error('Processing voice error:', err);
      setErrorMsg(err.message || 'Failed to analyze speech. Please try again or type.');
      setState('ERROR');
    }
  };

  // User confirms the extracted details
  const handleConfirmAndSave = async (confirmedData: VoiceAssistantExtractedData) => {
    if (!parsedResponse || !activeProfile) return;

    try {
      setIsSaving(true);
      const saveRes = await api.confirmSaveVoice({
        intent: parsedResponse.intent,
        extracted_data: confirmedData,
        profile_id: activeProfile.id,
        original_transcript: parsedResponse.original_transcript,
        original_language: parsedResponse.original_language,
        english_translation: parsedResponse.english_translation
      });

      setSpokenFeedbackText(saveRes.spoken_confirmation);
      setState('SUCCESS');

      // Speak confirmation in user's language
      const langToUse = activeProfile.preferred_language || language;
      ttsService.speak(saveRes.spoken_confirmation, langToUse, ttsSpeed);

      if (onSuccess) {
        onSuccess(saveRes);
      }

      // Auto close after 3.5 seconds
      setTimeout(() => {
        onClose();
      }, 3500);
    } catch (err: any) {
      console.error('Failed to save confirmed data:', err);
      setErrorMsg(err.message || 'Failed to save health information.');
      setState('ERROR');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="VoiceCare Assistant"
    >
      <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-teal-100 dark:border-slate-700 relative text-center flex flex-col items-center">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          aria-label="Close assistant"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Profile Pill */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-slate-700 border border-teal-200 dark:border-slate-600 text-xs font-semibold text-teal-800 dark:text-teal-300 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span>Profile: {activeProfile?.name || 'Self'} ({activeProfile?.relationship || 'Self'})</span>
        </div>

        {/* State: IDLE */}
        {state === 'IDLE' && (
          <div className="w-full flex flex-col items-center py-2">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              {t.talk_to_voicecare}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mb-6">
              {t.speak_now}
            </p>

            {/* Giant Prominent Mic Button */}
            <button
              onClick={handleStartListening}
              className="w-24 h-24 rounded-full bg-teal-700 hover:bg-teal-800 text-white flex items-center justify-center shadow-xl shadow-teal-700/30 transition-transform active:scale-95 group mb-3 animate-mic-pulse"
              aria-label="Start recording speech"
            >
              <Mic className="w-12 h-12 transition-transform group-hover:scale-110" />
            </button>
            <span className="text-xs font-semibold text-teal-800 dark:text-teal-300 mb-4">
              {t.tap_to_speak}
            </span>

            {!isSpeechSupported && (
              <div className="w-full mb-4 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 text-left flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Microphone Note:</span> Live browser speech recognition requires Google Chrome or Edge on HTTPS. You can also tap any phrase below or type directly to test voice parsing!
                </div>
              </div>
            )}

            {/* One-Tap Voice Demo Samples */}
            <div className="w-full text-left pt-3 border-t border-slate-100 dark:border-slate-700">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Or Tap a Demo Phrase to Test:
              </div>
              <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
                {DEMO_VOICE_SAMPLES.map((sample, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setTranscript(sample.text);
                      handleProcessTranscript(sample.text);
                    }}
                    className="text-left p-2.5 rounded-xl border border-teal-100 dark:border-slate-700 hover:bg-teal-50 dark:hover:bg-slate-700/60 transition-colors"
                  >
                    <div className="text-xs font-bold text-teal-700 dark:text-teal-400">{sample.label}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 italic truncate">"{sample.text}"</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Manual Text Fallback */}
            <div className="w-full mt-4 flex items-center gap-2">
              <input
                type="text"
                value={manualInput}
                onChange={e => setManualInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleProcessTranscript(manualInput);
                }}
                placeholder="Or type your health information here..."
                className="flex-1 px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
              <button
                onClick={() => handleProcessTranscript(manualInput)}
                disabled={!manualInput.trim()}
                className="p-2.5 bg-teal-700 text-white rounded-xl disabled:opacity-40 hover:bg-teal-800 transition-colors"
                aria-label="Send text"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* State: LISTENING */}
        {state === 'LISTENING' && (
          <div className="w-full flex flex-col items-center py-4">
            <h2 className="text-xl font-bold text-teal-700 dark:text-teal-400 mb-1">
              {t.listening}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Listening in {activeProfile?.preferred_language?.toUpperCase() || language.toUpperCase()}
            </p>

            <WaveformVisualizer isListening={true} />

            <div className="w-full bg-teal-50 dark:bg-slate-900/60 rounded-2xl p-4 my-4 min-h-[72px] flex items-center justify-center border border-teal-100 dark:border-slate-700">
              <p className="text-base font-semibold text-slate-800 dark:text-slate-100 italic">
                {transcript ? `"${transcript}"` : t.speak_now}
              </p>
            </div>

            <button
              onClick={handleStopListening}
              className="px-6 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-md flex items-center gap-2 transition-transform active:scale-95"
            >
              <MicOff className="w-4 h-4" />
              <span>Done Speaking</span>
            </button>
          </div>
        )}

        {/* State: PROCESSING */}
        {state === 'PROCESSING' && (
          <div className="w-full flex flex-col items-center py-8">
            <div className="w-16 h-16 rounded-full border-4 border-teal-200 dark:border-teal-900 border-t-teal-700 dark:border-t-teal-400 animate-spin mb-4" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              {t.processing}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
              Analyzing medical context, language script, and extracting details...
            </p>
          </div>
        )}

        {/* State: CONFIRMING */}
        {state === 'CONFIRMING' && parsedResponse && (
          <div className="w-full flex flex-col items-center">
            <ConfirmationCard
              data={parsedResponse}
              onConfirm={handleConfirmAndSave}
              onCancel={() => setState('IDLE')}
              isSaving={isSaving}
            />
          </div>
        )}

        {/* State: SEARCH_RESULT */}
        {state === 'SEARCH_RESULT' && searchResult && (
          <div className="w-full text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                Health Search Answer
              </span>
              <button
                onClick={() => ttsService.speak(searchResult.spoken_answer, language, ttsSpeed)}
                className="p-1.5 rounded-lg text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-slate-700"
                title="Play Audio"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-teal-50/80 dark:bg-slate-900/60 p-4 rounded-2xl mb-4 border border-teal-100 dark:border-slate-700">
              <p className="text-base font-medium text-slate-800 dark:text-slate-100 mb-2">
                {searchResult.answer_text}
              </p>
              <p className="text-xs text-teal-800 dark:text-teal-300 italic">
                "{searchResult.spoken_answer}"
              </p>
            </div>

            {searchResult.total_matches > 0 && (
              <div className="mb-4">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Matched Records ({searchResult.total_matches}):
                </div>
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {searchResult.results?.medical_history?.map((m: any) => (
                    <div key={m.id} className="text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600">
                      <span className="font-bold text-teal-700 dark:text-teal-400">Illness:</span> {m.title} ({m.event_date || 'Recent'})
                    </div>
                  ))}
                  {searchResult.results?.medications?.map((m: any) => (
                    <div key={m.id} className="text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600">
                      <span className="font-bold text-teal-700 dark:text-teal-400">Medicine:</span> {m.medicine_name} {m.dosage}
                    </div>
                  ))}
                  {searchResult.results?.documents?.map((d: any) => (
                    <div key={d.id} className="text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600">
                      <span className="font-bold text-teal-700 dark:text-teal-400">Document:</span> {d.document_name} ({d.category})
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => setState('IDLE')}
              className="w-full py-2.5 rounded-xl bg-teal-700 text-white font-medium hover:bg-teal-800 transition-colors"
            >
              Ask Another Question
            </button>
          </div>
        )}

        {/* State: SUCCESS */}
        {state === 'SUCCESS' && (
          <div className="w-full flex flex-col items-center py-6 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
              <Check className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              Successfully Saved!
            </h3>
            <p className="text-sm font-medium text-teal-800 dark:text-teal-300 max-w-sm mb-4">
              "{spokenFeedbackText}"
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Volume2 className="w-4 h-4 text-teal-600" />
              <span>Spoken confirmation played in your chosen language</span>
            </div>
          </div>
        )}

        {/* State: ERROR */}
        {state === 'ERROR' && (
          <div className="w-full flex flex-col items-center py-4 text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mb-3">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
              Could Not Complete Voice Request
            </h3>
            <p className="text-xs text-red-600 dark:text-red-400 max-w-sm mb-5">
              {errorMsg}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setState('IDLE')}
                className="px-5 py-2 rounded-xl bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs text-slate-700 dark:text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
