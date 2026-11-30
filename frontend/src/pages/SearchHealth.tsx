import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useActiveProfile } from '../contexts/ActiveProfileContext';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { speechService } from '../services/speechRecognition';
import { ttsService } from '../services/speechSynthesis';
import { api } from '../services/api';
import { Search, Mic, MicOff, Volume2, Sparkles, FileText, Pill, Folder } from 'lucide-react';

interface SearchHealthProps {
  onOpenVoiceAssistant: () => void;
}

export const SearchHealth: React.FC<SearchHealthProps> = () => {
  const { t, language } = useLanguage();
  const { activeProfile } = useActiveProfile();
  const { ttsSpeed } = useAccessibility();

  const [queryText, setQueryText] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [searchResult, setSearchResult] = useState<any | null>(null);

  const sampleQueries = [
    { lang: 'te', text: 'Naku mundu eppudaina dengue vachinda?' },
    { lang: 'te', text: 'Eroju podduna em tablet vesukunna?' },
    { lang: 'hi', text: 'Kya mujhe pehle kabhi dengue hua tha?' },
    { lang: 'en', text: 'What medicine did I take today?' },
    { lang: 'en', text: 'Did I have fever or hospital visit last year?' }
  ];

  const handleSearch = async (text: string) => {
    if (!text || !text.trim() || !activeProfile) return;

    try {
      setIsSearching(true);
      const res = await api.searchHealthRecords({
        query: text.trim(),
        profile_id: activeProfile.id,
        language
      });
      setSearchResult(res);

      // Play audio response automatically
      if (res.spoken_answer) {
        ttsService.speak(res.spoken_answer, language, ttsSpeed);
      }
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const startVoiceSearch = () => {
    setIsListening(true);
    speechService.startListening({
      language: activeProfile?.preferred_language || language,
      onResult: (transcript: string, isFinal: boolean) => {
        setQueryText(transcript);
        if (isFinal) {
          setIsListening(false);
          handleSearch(transcript);
        }
      },
      onError: (err: string) => {
        setIsListening(false);
        console.warn(err);
      },
      onEnd: () => {
        setIsListening(false);
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 pb-24 animate-fade-in space-y-6 text-left">
      {/* Title */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-teal-600" />
          <span>{t.nav_search}</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Ask questions about past illnesses, medicines, or reports in your natural language.
        </p>
      </div>

      {/* Voice & Text Search Bar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-teal-100 dark:border-slate-700 shadow-md">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={queryText}
            onChange={e => setQueryText(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleSearch(queryText);
            }}
            placeholder="Ask anything: 'Did I have dengue before?' or speak..."
            className="flex-1 px-4 py-3 text-sm rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />

          <button
            onClick={isListening ? () => speechService.stopListening() : startVoiceSearch}
            className={`p-3 rounded-2xl font-bold flex items-center justify-center transition-all ${
              isListening
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-teal-700 hover:bg-teal-800 text-white shadow-md'
            }`}
            title="Search with Voice"
            aria-label="Voice search"
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            onClick={() => handleSearch(queryText)}
            disabled={isSearching || !queryText.trim()}
            className="px-5 py-3 bg-teal-800 hover:bg-teal-900 disabled:opacity-40 text-white text-xs sm:text-sm font-bold rounded-2xl transition-colors hidden sm:block"
          >
            {isSearching ? 'Searching...' : 'Search'}
          </button>
        </div>

        {/* Quick Sample Questions */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/60">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Try asking one of these sample questions:
          </div>
          <div className="flex flex-wrap gap-2">
            {sampleQueries.map((q, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setQueryText(q.text);
                  handleSearch(q.text);
                }}
                className="text-xs px-3 py-1.5 rounded-xl border border-teal-100 dark:border-slate-700 bg-teal-50/50 dark:bg-slate-700/50 hover:bg-teal-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
              >
                "{q.text}"
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search Result Card */}
      {searchResult && (
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-teal-200 dark:border-slate-700 shadow-lg animate-fade-in space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                Answer for "{searchResult.query}"
              </span>
              {searchResult.english_query && searchResult.english_query !== searchResult.query && (
                <div className="text-xs text-slate-400 italic">
                  Translated: {searchResult.english_query}
                </div>
              )}
            </div>

            <button
              onClick={() => ttsService.speak(searchResult.spoken_answer, language, ttsSpeed)}
              className="p-2 rounded-xl bg-teal-50 dark:bg-slate-700 text-teal-800 dark:text-teal-300 hover:bg-teal-100 flex items-center gap-1.5 text-xs font-bold"
              title="Play Spoken Answer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Listen</span>
            </button>
          </div>

          {/* Primary Answer Display */}
          <div className="bg-teal-50/70 dark:bg-slate-900/60 p-4 rounded-2xl border border-teal-100 dark:border-slate-700">
            <p className="text-base font-bold text-slate-900 dark:text-white leading-relaxed mb-2">
              {searchResult.answer_text}
            </p>
            <p className="text-xs font-medium text-teal-900 dark:text-teal-300 italic">
              "{searchResult.spoken_answer}"
            </p>
          </div>

          {/* Matched Details Breakout */}
          {searchResult.total_matches > 0 && (
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Found in your records ({searchResult.total_matches}):
              </h4>

              {/* Matched History */}
              {searchResult.results?.medical_history?.map((m: any) => (
                <div key={m.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-300">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {m.title} ({m.category})
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Recorded Date: {m.event_date || 'Recent'} • Treatment: {m.treatment_received || 'Recorded'}
                    </div>
                    <p className="text-xs italic text-slate-600 dark:text-slate-300 mt-1">
                      "{m.original_transcript}"
                    </p>
                  </div>
                </div>
              ))}

              {/* Matched Meds */}
              {searchResult.results?.medications?.map((m: any) => (
                <div key={m.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300">
                    <Pill className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {m.medicine_name} {m.dosage}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Taken on {m.date_taken} at {m.time_taken} • Reason: {m.reason || 'General'}
                    </div>
                  </div>
                </div>
              ))}

              {/* Matched Docs */}
              {searchResult.results?.documents?.map((d: any) => (
                <div key={d.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300">
                    <Folder className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {d.document_name} ({d.category})
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Uploaded: {d.upload_date.split('T')[0]}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
