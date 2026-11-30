import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useActiveProfile } from '../contexts/ActiveProfileContext';
import { api } from '../services/api';
import { ttsService } from '../services/speechSynthesis';
import { Reminder } from '../types';
import {
  Bell,
  Plus,
  Clock,
  Volume2,
  Trash2,
  Edit2,
  Power,
  Play,
  Mic,
  X,
  Sparkles
} from 'lucide-react';

interface RemindersProps {
  onOpenVoiceAssistant: () => void;
}

export const Reminders: React.FC<RemindersProps> = ({ onOpenVoiceAssistant }) => {
  const { t, language } = useLanguage();
  const { activeProfile } = useActiveProfile();

  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Manual Add/Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [editingRem, setEditingRem] = useState<Reminder | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    medicine_name: '',
    dosage: '1 tablet',
    reminder_time: '08:00',
    frequency: 'daily' as 'daily' | 'once' | 'weekly',
    days_of_week: 'all',
    spoken_reminder_text: ''
  });

  const fetchReminders = async () => {
    if (!activeProfile) return;
    try {
      setIsLoading(true);
      const res = await api.getReminders({ profile_id: activeProfile.id });
      setReminders(res.reminders || []);
    } catch (err) {
      console.error('Failed to fetch reminders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, [activeProfile]);

  const handleOpenAdd = () => {
    setEditingRem(null);
    setFormData({
      title: '',
      medicine_name: '',
      dosage: '1 tablet',
      reminder_time: '08:00',
      frequency: 'daily',
      days_of_week: 'all',
      spoken_reminder_text: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (r: Reminder) => {
    setEditingRem(r);
    setFormData({
      title: r.title,
      medicine_name: r.medicine_name || '',
      dosage: r.dosage || '',
      reminder_time: r.reminder_time,
      frequency: r.frequency as any,
      days_of_week: r.days_of_week,
      spoken_reminder_text: r.spoken_reminder_text || ''
    });
    setShowModal(true);
  };

  const handleToggleActive = async (rem: Reminder) => {
    try {
      await api.updateReminder(rem.id, { is_active: rem.is_active ? 0 : 1 });
      fetchReminders();
    } catch (err) {
      console.error('Failed to toggle reminder:', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this reminder?')) return;
    try {
      await api.deleteReminder(id);
      fetchReminders();
    } catch (err) {
      console.error('Failed to delete reminder:', err);
    }
  };

  // Immediate Test Trigger: plays audio chime + spoken reminder right now
  const handleTestTrigger = (rem: Reminder) => {
    ttsService.playChime('reminder');
    const spokenText = rem.spoken_reminder_text || `Please take your medicine ${rem.medicine_name || rem.title}.`;
    ttsService.speak(spokenText, rem.original_language || language);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfile || !formData.title.trim()) return;

    try {
      if (editingRem) {
        await api.updateReminder(editingRem.id, formData);
      } else {
        await api.createReminder({
          ...formData,
          profile_id: activeProfile.id,
          original_language: language,
          start_date: new Date().toISOString().split('T')[0]
        });
      }
      setShowModal(false);
      fetchReminders();
    } catch (err) {
      console.error('Save reminder error:', err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-4 pb-24 animate-fade-in space-y-5">
      {/* Title & CTAs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {t.nav_reminders}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Voice-enabled medication alarms and schedules for {activeProfile?.name}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenVoiceAssistant}
            className="flex-1 sm:flex-initial px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold text-xs shadow-md flex items-center justify-center gap-2"
          >
            <Mic className="w-4 h-4 animate-pulse" />
            <span>Speak Reminder</span>
          </button>
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl font-semibold text-xs flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Manual</span>
          </button>
        </div>
      </div>

      {/* Reminders List */}
      {isLoading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading reminders...</div>
      ) : reminders.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-3xl border border-teal-100 dark:border-slate-700 p-6">
          <Bell className="w-12 h-12 text-amber-600 mx-auto mb-3 opacity-40" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-1">
            {t.no_reminders}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
            Tap the microphone and say: "Remind me every morning at 8 AM to take my medicine".
          </p>
          <button
            onClick={onOpenVoiceAssistant}
            className="px-5 py-2.5 bg-teal-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2"
          >
            <Mic className="w-4 h-4" />
            <span>Set Reminder with Voice</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {reminders.map(rem => (
            <div
              key={rem.id}
              className={`rounded-3xl p-5 border transition-all text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                rem.is_active
                  ? 'bg-white dark:bg-slate-800 border-teal-100 dark:border-slate-700 shadow-sm'
                  : 'bg-slate-100/60 dark:bg-slate-850 border-slate-200 dark:border-slate-800 opacity-70'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 shadow-sm ${
                  rem.is_active
                    ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                }`}>
                  <Clock className="w-6 h-6" />
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">
                      {rem.reminder_time}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 capitalize">
                      {rem.frequency}
                    </span>
                    {!rem.is_active && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500">
                        Paused
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
                    {rem.title} {rem.dosage ? `(${rem.dosage})` : ''}
                  </h3>

                  {rem.spoken_reminder_text && (
                    <p className="text-xs text-teal-800 dark:text-teal-300 italic flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      <span>"{rem.spoken_reminder_text}"</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  onClick={() => handleTestTrigger(rem)}
                  className="px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/50 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 text-xs font-bold border border-teal-200 dark:border-teal-800 flex items-center gap-1 transition-transform active:scale-95"
                  title="Test Sound & Voice Now"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Test Audio</span>
                </button>

                <button
                  onClick={() => handleToggleActive(rem)}
                  className={`p-2 rounded-xl transition-colors ${
                    rem.is_active
                      ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100'
                      : 'text-slate-400 bg-slate-200 dark:bg-slate-700'
                  }`}
                  title={rem.is_active ? 'Pause Reminder' : 'Activate Reminder'}
                >
                  <Power className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleOpenEdit(rem)}
                  className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleDelete(rem.id)}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Manual Schedule Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-teal-100 dark:border-slate-700 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingRem ? 'Edit Medication Reminder' : 'Schedule Medication Reminder'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs sm:text-sm text-left">
              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Reminder Title / Medicine *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Take Blood Pressure Tablet"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Reminder Time (HH:MM) *
                  </label>
                  <input
                    type="time"
                    required
                    value={formData.reminder_time}
                    onChange={e => setFormData({ ...formData, reminder_time: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Frequency
                  </label>
                  <select
                    value={formData.frequency}
                    onChange={e => setFormData({ ...formData, frequency: e.target.value as any })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  >
                    <option value="daily">Daily</option>
                    <option value="once">Once</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Dosage
                </label>
                <input
                  type="text"
                  value={formData.dosage}
                  onChange={e => setFormData({ ...formData, dosage: e.target.value })}
                  placeholder="e.g. 40mg, 1 tablet"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Custom Spoken Reminder in Your Language
                </label>
                <textarea
                  rows={2}
                  value={formData.spoken_reminder_text}
                  onChange={e => setFormData({ ...formData, spoken_reminder_text: e.target.value })}
                  placeholder="దయచేసి మీ మందు వేసుకోండి..."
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
