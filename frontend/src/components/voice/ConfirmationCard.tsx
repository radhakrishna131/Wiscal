import React, { useState } from 'react';
import { VoiceAssistantResponse, VoiceAssistantExtractedData } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { ttsService } from '../../services/speechSynthesis';
import { Volume2, CheckCircle2, Edit3, X, AlertCircle } from 'lucide-react';

interface ConfirmationCardProps {
  data: VoiceAssistantResponse;
  onConfirm: (confirmedData: VoiceAssistantExtractedData) => void;
  onCancel: () => void;
  isSaving: boolean;
}

export const ConfirmationCard: React.FC<ConfirmationCardProps> = ({
  data,
  onConfirm,
  onCancel,
  isSaving
}) => {
  const { t, language } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<VoiceAssistantExtractedData>({ ...data.extracted_data });

  const intentLabels: Record<string, string> = {
    ADD_MEDICAL_HISTORY: t.action_add_history,
    RECORD_MEDICATION: t.action_record_med,
    SET_REMINDER: t.action_set_reminder,
    SEARCH_HEALTH: t.action_search
  };

  const playVoice = (text: string, lang = language) => {
    ttsService.speak(text, lang as any);
  };

  const handleFieldChange = (field: keyof VoiceAssistantExtractedData, val: any) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-lg border border-teal-100 dark:border-slate-700 text-left max-w-lg w-full">
      {/* Header Tag */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300">
          {intentLabels[data.intent] || data.intent}
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Detected: {data.original_language.toUpperCase()}
        </span>
      </div>

      {/* Spoken Utterance & Translation */}
      <div className="bg-teal-50/60 dark:bg-slate-900/50 rounded-xl p-3 mb-4 space-y-2 border border-teal-100/50 dark:border-slate-700/50">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-0.5">
              {t.original_transcript}
            </div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 italic">
              "{data.original_transcript}"
            </p>
          </div>
          <button
            onClick={() => playVoice(data.original_transcript, data.original_language)}
            className="p-1.5 rounded-lg text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-slate-800 transition-colors"
            title="Listen to original"
            aria-label="Listen to original transcript"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        {data.english_translation && data.english_translation !== data.original_transcript && (
          <div className="pt-2 border-t border-teal-100/40 dark:border-slate-700/40">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-0.5">
              {t.english_translation}
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              {data.english_translation}
            </p>
          </div>
        )}
      </div>

      {/* Extracted Information Display or Edit Form */}
      {!isEditing ? (
        <div className="space-y-2.5 mb-5 text-sm">
          {data.intent === 'ADD_MEDICAL_HISTORY' && (
            <>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-700/50">
                <span className="text-slate-500 dark:text-slate-400">{t.category}:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{formData.category}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-700/50">
                <span className="text-slate-500 dark:text-slate-400">{t.condition}:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{formData.title || formData.condition}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-700/50">
                <span className="text-slate-500 dark:text-slate-400">{t.date}:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {formData.event_date || 'Approximate / Recent'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-700/50">
                <span className="text-slate-500 dark:text-slate-400">{t.treatment}:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{formData.treatment_received || 'Recorded'}</span>
              </div>
            </>
          )}

          {data.intent === 'RECORD_MEDICATION' && (
            <>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-700/50">
                <span className="text-slate-500 dark:text-slate-400">{t.medicine}:</span>
                <span className="font-semibold text-teal-700 dark:text-teal-400">{formData.medicine_name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-700/50">
                <span className="text-slate-500 dark:text-slate-400">{t.dosage}:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{formData.dosage || '1 tablet'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-700/50">
                <span className="text-slate-500 dark:text-slate-400">{t.time}:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{formData.time_taken || '08:00 AM'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-700/50">
                <span className="text-slate-500 dark:text-slate-400">Reason:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{formData.reason || 'General'}</span>
              </div>
            </>
          )}

          {data.intent === 'SET_REMINDER' && (
            <>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-700/50">
                <span className="text-slate-500 dark:text-slate-400">{t.medicine}:</span>
                <span className="font-semibold text-teal-700 dark:text-teal-400">{formData.medicine_name || formData.title}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-700/50">
                <span className="text-slate-500 dark:text-slate-400">{t.time}:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{formData.reminder_time} (Daily)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-700/50">
                <span className="text-slate-500 dark:text-slate-400">{t.dosage}:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{formData.dosage || '1 tablet'}</span>
              </div>
            </>
          )}
        </div>
      ) : (
        /* Edit Form Mode */
        <div className="space-y-3 mb-5 text-sm">
          {data.intent === 'ADD_MEDICAL_HISTORY' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">{t.condition}</label>
                <input
                  type="text"
                  value={formData.title || ''}
                  onChange={e => handleFieldChange('title', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">{t.date}</label>
                <input
                  type="text"
                  value={formData.event_date || ''}
                  placeholder="e.g. 2025, Last year"
                  onChange={e => handleFieldChange('event_date', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">{t.treatment}</label>
                <input
                  type="text"
                  value={formData.treatment_received || ''}
                  onChange={e => handleFieldChange('treatment_received', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </>
          )}

          {data.intent === 'RECORD_MEDICATION' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">{t.medicine}</label>
                <input
                  type="text"
                  value={formData.medicine_name || ''}
                  onChange={e => handleFieldChange('medicine_name', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">{t.dosage}</label>
                  <input
                    type="text"
                    value={formData.dosage || ''}
                    onChange={e => handleFieldChange('dosage', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">{t.time}</label>
                  <input
                    type="text"
                    value={formData.time_taken || ''}
                    onChange={e => handleFieldChange('time_taken', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </>
          )}

          {data.intent === 'SET_REMINDER' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">{t.medicine}</label>
                <input
                  type="text"
                  value={formData.medicine_name || ''}
                  onChange={e => handleFieldChange('medicine_name', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Reminder Time (HH:MM 24h)</label>
                <input
                  type="time"
                  value={formData.reminder_time || '08:00'}
                  onChange={e => handleFieldChange('reminder_time', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </>
          )}
        </div>
      )}

      {/* Confirmation Prompt */}
      <div className="bg-amber-50 dark:bg-amber-950/40 p-3 rounded-xl border border-amber-200/60 dark:border-amber-800/40 mb-4 flex items-center gap-2">
        <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
        <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
          {t.confirm_info_question}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => onConfirm(formData)}
          disabled={isSaving}
          className="flex-1 min-h-[46px] bg-teal-700 hover:bg-teal-800 text-white font-medium px-4 py-2.5 rounded-xl shadow-md flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>{isSaving ? 'Saving...' : t.confirm_and_save}</span>
        </button>

        <button
          onClick={() => setIsEditing(!isEditing)}
          disabled={isSaving}
          className="min-h-[46px] px-3.5 py-2.5 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl flex items-center gap-1.5 transition-colors"
          title="Edit Details"
        >
          <Edit3 className="w-4 h-4" />
          <span className="text-xs">{isEditing ? 'Done' : t.edit_info}</span>
        </button>

        <button
          onClick={onCancel}
          disabled={isSaving}
          className="min-h-[46px] px-3.5 py-2.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-xl"
          title="Cancel"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
