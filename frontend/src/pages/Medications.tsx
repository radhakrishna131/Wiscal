import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useActiveProfile } from '../contexts/ActiveProfileContext';
import { api } from '../services/api';
import { ttsService } from '../services/speechSynthesis';
import { MedicationRecord } from '../types';
import {
  Pill,
  Plus,
  Search,
  Clock,
  Calendar,
  Volume2,
  Trash2,
  Edit2,
  Mic,
  X,
  AlertCircle
} from 'lucide-react';

interface MedicationsProps {
  onOpenVoiceAssistant: () => void;
}

export const Medications: React.FC<MedicationsProps> = ({ onOpenVoiceAssistant }) => {
  const { t, language } = useLanguage();
  const { activeProfile } = useActiveProfile();

  const [medications, setMedications] = useState<MedicationRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  // Manual Add/Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [editingMed, setEditingMed] = useState<MedicationRecord | null>(null);
  const [formData, setFormData] = useState({
    medicine_name: '',
    dosage: '1 tablet',
    frequency: 'Once daily',
    time_taken: '08:00 AM',
    date_taken: new Date().toISOString().split('T')[0],
    reason: '',
    prescribed_by: '',
    notes: ''
  });

  const fetchMedications = async () => {
    if (!activeProfile) return;
    try {
      setIsLoading(true);
      const res = await api.getMedications({
        profile_id: activeProfile.id,
        search: searchQuery
      });
      setMedications(res.medications || []);
    } catch (err) {
      console.error('Failed to fetch medications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMedications();
  }, [activeProfile, searchQuery]);

  const handleOpenAdd = () => {
    setEditingMed(null);
    setFormData({
      medicine_name: '',
      dosage: '1 tablet',
      frequency: 'Once daily',
      time_taken: '08:00 AM',
      date_taken: new Date().toISOString().split('T')[0],
      reason: '',
      prescribed_by: '',
      notes: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (m: MedicationRecord) => {
    setEditingMed(m);
    setFormData({
      medicine_name: m.medicine_name,
      dosage: m.dosage || '',
      frequency: m.frequency || '',
      time_taken: m.time_taken || '',
      date_taken: m.date_taken || '',
      reason: m.reason || '',
      prescribed_by: m.prescribed_by || '',
      notes: m.notes || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this medication record?')) return;
    try {
      await api.deleteMedication(id);
      fetchMedications();
    } catch (err) {
      console.error('Failed to delete medication:', err);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfile || !formData.medicine_name.trim()) return;

    try {
      if (editingMed) {
        await api.updateMedication(editingMed.id, formData);
      } else {
        await api.createMedication({
          ...formData,
          profile_id: activeProfile.id,
          original_language: language,
          original_transcript: `I took ${formData.medicine_name} ${formData.dosage} at ${formData.time_taken}.`
        });
      }
      setShowModal(false);
      fetchMedications();
    } catch (err) {
      console.error('Save medication error:', err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-4 pb-24 animate-fade-in space-y-5">
      {/* Title & CTAs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {t.nav_meds}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Medication log and taken history for {activeProfile?.name}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenVoiceAssistant}
            className="flex-1 sm:flex-initial px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold text-xs shadow-md flex items-center justify-center gap-2"
          >
            <Mic className="w-4 h-4 animate-pulse" />
            <span>Speak Medication</span>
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

      {/* Safety Notice Callout */}
      <div className="bg-teal-50 dark:bg-slate-800/80 p-3.5 rounded-2xl border border-teal-100 dark:border-slate-700 flex items-start gap-2.5 text-xs text-teal-900 dark:text-teal-200">
        <AlertCircle className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
        <p>
          VoiceCare records the medication information you supply for personal memory. It does not prescribe dosages or recommend clinical treatments.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search by medicine name, reason, or notes..."
          className="w-full pl-10 pr-4 py-2 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
        />
      </div>

      {/* Medication List */}
      {isLoading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading medicines...</div>
      ) : medications.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-3xl border border-teal-100 dark:border-slate-700 p-6">
          <Pill className="w-12 h-12 text-teal-600 mx-auto mb-3 opacity-40" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-1">
            No medication records yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
            Tap the microphone and say: "Today morning 8 ki BP tablet vesukunna" to record a medicine.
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {medications.map(med => (
            <div
              key={med.id}
              className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-teal-100 dark:border-slate-700 shadow-sm text-left flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold">
                      <Pill className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {med.medicine_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(med)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(med.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 mb-3">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Dosage:</span>
                    <span className="font-semibold">{med.dosage || '1 tablet'}</span>
                  </div>
                  {med.time_taken && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Time Taken:</span>
                      <span className="font-semibold flex items-center gap-1">
                        <Clock className="w-3 h-3 text-teal-600" />
                        {med.time_taken}
                      </span>
                    </div>
                  )}
                  {med.date_taken && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Date:</span>
                      <span className="font-semibold flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-teal-600" />
                        {med.date_taken}
                      </span>
                    </div>
                  )}
                  {med.reason && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Reason:</span>
                      <span className="font-semibold text-teal-800 dark:text-teal-300">{med.reason}</span>
                    </div>
                  )}
                </div>

                {med.original_transcript && (
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700/50 text-xs italic text-slate-700 dark:text-slate-300 flex items-center justify-between">
                    <span className="truncate">"{med.original_transcript}"</span>
                    <button
                      onClick={() => ttsService.speak(med.original_transcript!, med.original_language || language)}
                      className="p-1 text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-slate-800 rounded"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Manual Add/Edit */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-teal-100 dark:border-slate-700 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingMed ? 'Edit Medication' : 'Record Medication'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs sm:text-sm text-left">
              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Medicine Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.medicine_name}
                  onChange={e => setFormData({ ...formData, medicine_name: e.target.value })}
                  placeholder="e.g. Paracetamol, Telmisartan 40mg"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Dosage
                  </label>
                  <input
                    type="text"
                    value={formData.dosage}
                    onChange={e => setFormData({ ...formData, dosage: e.target.value })}
                    placeholder="e.g. 500mg, 1 tablet"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Time Taken
                  </label>
                  <input
                    type="text"
                    value={formData.time_taken}
                    onChange={e => setFormData({ ...formData, time_taken: e.target.value })}
                    placeholder="e.g. 08:00 AM"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={formData.date_taken}
                    onChange={e => setFormData({ ...formData, date_taken: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Reason
                  </label>
                  <input
                    type="text"
                    value={formData.reason}
                    onChange={e => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="e.g. Fever, Blood Pressure"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Additional Notes
                </label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Taken after food, with warm water..."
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
