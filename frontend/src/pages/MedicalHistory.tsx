import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useActiveProfile } from '../contexts/ActiveProfileContext';
import { api } from '../services/api';
import { ttsService } from '../services/speechSynthesis';
import { MedicalHistoryRecord } from '../types';
import {
  Plus,
  Search,
  Volume2,
  Calendar,
  Building2,
  Stethoscope,
  Trash2,
  Edit2,
  Filter,
  Mic,
  X,
  CheckCircle2
} from 'lucide-react';

interface MedicalHistoryProps {
  onOpenVoiceAssistant: () => void;
}

export const MedicalHistory: React.FC<MedicalHistoryProps> = ({ onOpenVoiceAssistant }) => {
  const { t, language } = useLanguage();
  const { activeProfile } = useActiveProfile();

  const [records, setRecords] = useState<MedicalHistoryRecord[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  // Manual Add/Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MedicalHistoryRecord | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Previous Illness',
    condition: '',
    event_date: '',
    is_date_approximate: 0,
    treatment_received: '',
    hospital_name: '',
    original_transcript: '',
    english_translation: '',
    notes: ''
  });

  const categories = [
    'all',
    'Previous Illness',
    'Symptom',
    'Surgery',
    'Treatment',
    'Allergy',
    'Hospital Visit',
    'Chronic Condition'
  ];

  const fetchRecords = async () => {
    if (!activeProfile) return;
    try {
      setIsLoading(true);
      const res = await api.getMedicalHistory({
        profile_id: activeProfile.id,
        category: selectedCategory,
        search: searchQuery
      });
      setRecords(res.records || []);
    } catch (err) {
      console.error('Error fetching records:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [activeProfile, selectedCategory, searchQuery]);

  const handleOpenAdd = () => {
    setEditingRecord(null);
    setFormData({
      title: '',
      category: 'Previous Illness',
      condition: '',
      event_date: '',
      is_date_approximate: 0,
      treatment_received: '',
      hospital_name: '',
      original_transcript: '',
      english_translation: '',
      notes: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (rec: MedicalHistoryRecord) => {
    setEditingRecord(rec);
    setFormData({
      title: rec.title,
      category: rec.category,
      condition: rec.condition || '',
      event_date: rec.event_date || '',
      is_date_approximate: rec.is_date_approximate || 0,
      treatment_received: rec.treatment_received || '',
      hospital_name: rec.hospital_name || '',
      original_transcript: rec.original_transcript,
      english_translation: rec.english_translation,
      notes: rec.notes || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this medical record?')) return;
    try {
      await api.deleteMedicalHistory(id);
      fetchRecords();
    } catch (err) {
      console.error('Failed to delete record:', err);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfile || !formData.title.trim()) return;

    try {
      if (editingRecord) {
        await api.updateMedicalHistory(editingRecord.id, formData);
      } else {
        await api.createMedicalHistory({
          ...formData,
          profile_id: activeProfile.id,
          original_language: language,
          original_transcript: formData.original_transcript || formData.title,
          english_translation: formData.english_translation || formData.title
        });
      }
      setShowModal(false);
      fetchRecords();
    } catch (err) {
      console.error('Save record error:', err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-4 pb-24 animate-fade-in space-y-5">
      {/* Page Title & Voice CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {t.nav_records}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Chronological personal health timeline for {activeProfile?.name}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenVoiceAssistant}
            className="flex-1 sm:flex-initial px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold text-xs shadow-md flex items-center justify-center gap-2"
          >
            <Mic className="w-4 h-4 animate-pulse" />
            <span>Speak Record</span>
          </button>
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl font-semibold text-xs flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Manual Entry</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl border border-teal-100 dark:border-slate-700 shadow-sm space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={t.search_placeholder}
            className="w-full pl-10 pr-4 py-2 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap font-semibold transition-colors ${
                selectedCategory === cat
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              {cat === 'all' ? 'All Records' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Records Timeline */}
      {isLoading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading timeline...</div>
      ) : records.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-3xl border border-teal-100 dark:border-slate-700 p-6">
          <Stethoscope className="w-12 h-12 text-teal-600 mx-auto mb-3 opacity-40" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-1">
            {t.no_records}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
            Tap the microphone and tell VoiceCare about any past illness or hospital visit in your language.
          </p>
          <button
            onClick={onOpenVoiceAssistant}
            className="px-5 py-2.5 bg-teal-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2"
          >
            <Mic className="w-4 h-4" />
            <span>Record with Voice</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((rec, idx) => (
            <div
              key={rec.id}
              className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-teal-100/80 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow relative text-left"
            >
              {/* Category & Date Lockup */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-700/60 mb-3">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300">
                    {rec.category}
                  </span>
                  {rec.event_date && (
                    <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{rec.event_date} {rec.is_date_approximate ? '(Approx)' : ''}</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(rec)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                    title="Edit Record"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(rec.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30"
                    title="Delete Record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Title & Condition */}
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                {rec.title}
              </h3>

              {/* Spoken Transcript & Audio Player */}
              <div className="bg-teal-50/70 dark:bg-slate-900/50 rounded-2xl p-3.5 mb-3 border border-teal-100/60 dark:border-slate-700/50">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-400">
                    {t.original_transcript} ({rec.original_language?.toUpperCase()})
                  </span>
                  <button
                    onClick={() => ttsService.speak(rec.original_transcript, rec.original_language)}
                    className="p-1 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-slate-800 rounded-md"
                    title="Listen original voice"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-800 dark:text-slate-200 font-medium italic">
                  "{rec.original_transcript}"
                </p>

                {rec.english_translation && rec.english_translation !== rec.original_transcript && (
                  <div className="mt-2.5 pt-2 border-t border-teal-100/50 dark:border-slate-700/50">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                      {t.english_translation}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {rec.english_translation}
                    </p>
                  </div>
                )}
              </div>

              {/* Treatment & Hospital Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                {rec.treatment_received && (
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span><strong>Treatment:</strong> {rec.treatment_received}</span>
                  </div>
                )}
                {rec.hospital_name && (
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span><strong>Hospital:</strong> {rec.hospital_name}</span>
                  </div>
                )}
              </div>

              {rec.notes && (
                <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                  <strong>Notes:</strong> {rec.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Manual Entry / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-teal-100 dark:border-slate-700 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingRecord ? 'Edit Health Record' : 'Add Health Record'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs sm:text-sm text-left">
              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Title / Illness Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Dengue Fever, Knee Surgery"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  >
                    {categories.filter(c => c !== 'all').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Date of Event
                  </label>
                  <input
                    type="text"
                    value={formData.event_date}
                    onChange={e => setFormData({ ...formData, event_date: e.target.value })}
                    placeholder="e.g. 2025, Last year"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Treatment Received
                </label>
                <input
                  type="text"
                  value={formData.treatment_received}
                  onChange={e => setFormData({ ...formData, treatment_received: e.target.value })}
                  placeholder="e.g. Hospital admission, IV fluids"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Hospital / Clinic Name
                </label>
                <input
                  type="text"
                  value={formData.hospital_name}
                  onChange={e => setFormData({ ...formData, hospital_name: e.target.value })}
                  placeholder="e.g. Apollo Hospital"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Voice Transcript or Notes
                </label>
                <textarea
                  rows={3}
                  value={formData.original_transcript}
                  onChange={e => setFormData({ ...formData, original_transcript: e.target.value })}
                  placeholder="Describe your symptoms or experience in any language..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 dark:text-slate-300"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
