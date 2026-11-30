import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAccessibility } from '../../contexts/AccessibilityContext';
import { ttsService } from '../../services/speechSynthesis';
import { DueReminderNotification } from '../../types';
import { Bell, Check, Clock, Volume2, X } from 'lucide-react';

export const ReminderBanner: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { t, language } = useLanguage();
  const { ttsSpeed } = useAccessibility();
  const [dueList, setDueList] = useState<DueReminderNotification[]>([]);
  const [activeNotification, setActiveNotification] = useState<DueReminderNotification | null>(null);
  const [hasPlayedAudio, setHasPlayedAudio] = useState<Record<number, boolean>>({});

  const checkDueReminders = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.getDueReminders();
      const list = res.due_reminders || [];
      setDueList(list);

      if (list.length > 0) {
        const top = list[0];
        setActiveNotification(top);

        // Play chime & spoken reminder if not already played for this log_id
        if (!hasPlayedAudio[top.log_id]) {
          ttsService.playChime('reminder');
          if (top.spoken_reminder_text) {
            ttsService.speak(top.spoken_reminder_text, language, ttsSpeed);
          }
          setHasPlayedAudio(prev => ({ ...prev, [top.log_id]: true }));
        }
      } else {
        setActiveNotification(null);
      }
    } catch (err) {
      // quiet poll
    }
  };

  useEffect(() => {
    checkDueReminders();
    const interval = setInterval(checkDueReminders, 20000); // Poll every 20s
    return () => clearInterval(interval);
  }, [isAuthenticated, language]);

  const handleAction = async (action: 'completed' | 'snoozed') => {
    if (!activeNotification) return;
    try {
      await api.reminderAction(activeNotification.log_id, action);
      checkDueReminders();
    } catch (err) {
      console.error('Action error:', err);
    }
  };

  if (!activeNotification) return null;

  return (
    <div
      className="bg-amber-500 text-slate-950 px-4 py-3 shadow-md border-b-2 border-amber-600 animate-slide-down relative z-40"
      role="alert"
      aria-live="assertive"
    >
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-600 rounded-full text-white animate-bounce">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider bg-black/10 px-2 py-0.5 rounded">
                {t.due_now} ({activeNotification.reminder_time})
              </span>
              <span className="text-xs font-semibold opacity-90">
                For: {activeNotification.profile_name}
              </span>
            </div>
            <div className="text-base font-bold">
              {activeNotification.title} {activeNotification.dosage ? `(${activeNotification.dosage})` : ''}
            </div>
            {activeNotification.spoken_reminder_text && (
              <div className="text-xs italic opacity-95 text-slate-900 flex items-center gap-1 mt-0.5">
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                <span>"{activeNotification.spoken_reminder_text}"</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleAction('completed')}
            className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5 transition-transform active:scale-95"
          >
            <Check className="w-4 h-4" />
            <span>{t.completed}</span>
          </button>

          <button
            onClick={() => handleAction('snoozed')}
            className="px-3 py-2 bg-amber-100 hover:bg-white text-amber-950 text-xs font-bold rounded-xl border border-amber-400 flex items-center gap-1 transition-colors"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{t.snooze}</span>
          </button>

          <button
            onClick={() => setActiveNotification(null)}
            className="p-1.5 hover:bg-black/10 rounded-lg text-slate-900"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
