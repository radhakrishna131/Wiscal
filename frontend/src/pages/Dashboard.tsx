import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useActiveProfile } from '../contexts/ActiveProfileContext';
import { ttsService } from '../services/speechSynthesis';
import { api } from '../services/api';
import { MedicalHistoryRecord, MedicationRecord, Reminder, MedicalDocument } from '../types';
import { NavTab } from '../components/layout/BottomNav';
import {
  Mic,
  PlusCircle,
  Pill,
  Bell,
  FolderPlus,
  Search,
  Calendar,
  Volume2,
  Clock,
  ArrowRight,
  ShieldCheck,
  FileText
} from 'lucide-react';

interface DashboardProps {
  onOpenVoiceAssistant: () => void;
  onNavigateTab: (tab: NavTab) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onOpenVoiceAssistant,
  onNavigateTab
}) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { activeProfile } = useActiveProfile();

  const [recentRecords, setRecentRecords] = useState<MedicalHistoryRecord[]>([]);
  const [upcomingReminders, setUpcomingReminders] = useState<Reminder[]>([]);
  const [recentDocs, setRecentDocs] = useState<MedicalDocument[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadDashboardData = async () => {
    if (!activeProfile) return;
    try {
      setIsLoading(true);
      const [historyRes, remRes, docRes] = await Promise.all([
        api.getMedicalHistory({ profile_id: activeProfile.id }),
        api.getReminders({ profile_id: activeProfile.id, is_active: true }),
        api.getDocuments({ profile_id: activeProfile.id })
      ]);

      setRecentRecords((historyRes.records || []).slice(0, 3));
      setUpcomingReminders((remRes.reminders || []).slice(0, 3));
      setRecentDocs((docRes.documents || []).slice(0, 3));
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [activeProfile]);

  return (
    <div className="space-y-6 pb-20 animate-fade-in max-w-5xl mx-auto px-4 pt-4">
      {/* Greeting Banner */}
      <div className="bg-gradient-to-br from-teal-700 via-teal-800 to-teal-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-teal-100 text-xs font-semibold mb-3 border border-white/10">
            <ShieldCheck className="w-4 h-4 text-teal-300" />
            <span>Secure Personal Health Memory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
            {t.greeting}, {activeProfile?.name || user?.full_name}!
          </h1>
          <p className="text-sm sm:text-base text-teal-100/90 leading-relaxed mb-6">
            Speak in your mother tongue to record symptoms, medicines, documents, or reminders.
          </p>

          {/* Central Prominent Mic Hero */}
          <button
            onClick={onOpenVoiceAssistant}
            className="flex items-center gap-3 px-6 py-3.5 bg-white text-teal-900 hover:bg-teal-50 rounded-2xl font-bold shadow-lg shadow-black/20 transition-all active:scale-95 group"
          >
            <div className="w-9 h-9 rounded-xl bg-teal-100 group-hover:bg-teal-200 text-teal-800 flex items-center justify-center transition-colors">
              <Mic className="w-5 h-5 text-teal-700 animate-pulse" />
            </div>
            <div className="text-left">
              <div className="text-sm font-black">{t.talk_to_voicecare}</div>
              <div className="text-[11px] text-teal-700 font-medium">Telugu, Hindi, Tamil, Kannada, Malayalam, English</div>
            </div>
          </button>
        </div>

        {/* Decorative Wave Motif */}
        <div className="absolute -right-10 -bottom-10 opacity-15 pointer-events-none hidden sm:block">
          <Mic className="w-64 h-64 text-white" />
        </div>
      </div>

      {/* Quick Voice Actions Grid */}
      <div>
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
          {t.section_quick_actions}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <button
            onClick={() => onNavigateTab('records')}
            className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-teal-100 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-500 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between h-32 group"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {t.action_add_history}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Illness & visits</div>
            </div>
          </button>

          <button
            onClick={() => onNavigateTab('medicines')}
            className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-teal-100 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-500 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between h-32 group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {t.action_record_med}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Dose & timing</div>
            </div>
          </button>

          <button
            onClick={() => onNavigateTab('reminders')}
            className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-teal-100 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-500 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between h-32 group"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {t.action_set_reminder}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Audio alerts</div>
            </div>
          </button>

          <button
            onClick={() => onNavigateTab('documents')}
            className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-teal-100 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-500 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between h-32 group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <FolderPlus className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {t.action_upload_doc}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Prescriptions & scans</div>
            </div>
          </button>

          <button
            onClick={() => onNavigateTab('search')}
            className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-teal-100 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-500 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between h-32 group col-span-2 sm:col-span-1"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {t.action_search}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Ask natural questions</div>
            </div>
          </button>
        </div>
      </div>

      {/* Grid: Upcoming Reminders & Recent Health Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Upcoming Reminders Card */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-teal-100 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-3">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t.section_upcoming_reminders}
                </h3>
              </div>
              <button
                onClick={() => onNavigateTab('reminders')}
                className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {upcomingReminders.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs">
                {t.no_reminders}
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingReminders.map(rem => (
                  <div
                    key={rem.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-750 border border-slate-100 dark:border-slate-700/60 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 flex items-center justify-center font-bold text-xs shrink-0">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {rem.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {rem.reminder_time} • {rem.frequency}
                        </div>
                      </div>
                    </div>
                    {rem.spoken_reminder_text && (
                      <button
                        onClick={() => ttsService.speak(rem.spoken_reminder_text!, language)}
                        className="p-2 text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-slate-700 rounded-xl"
                        title="Listen reminder"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Health Activity */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-teal-100 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-teal-700" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t.section_recent_activity}
                </h3>
              </div>
              <button
                onClick={() => onNavigateTab('records')}
                className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1"
              >
                <span>View Timeline</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentRecords.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs">
                {t.no_records}
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentRecords.map(rec => (
                  <div
                    key={rec.id}
                    className="p-3 rounded-2xl bg-teal-50/40 dark:bg-slate-750 border border-teal-100/50 dark:border-slate-700/60"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-teal-900 dark:text-teal-300">
                        {rec.title}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {rec.event_date || 'Recent'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 italic line-clamp-1">
                      "{rec.original_transcript}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Health Documents Section */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-teal-100 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-3">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.section_recent_docs}
            </h3>
          </div>
          <button
            onClick={() => onNavigateTab('documents')}
            className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1"
          >
            <span>All Documents</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentDocs.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-xs">
            {t.no_documents}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {recentDocs.map(doc => (
              <div
                key={doc.id}
                className="p-3.5 rounded-2xl border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60">
                    {doc.category}
                  </span>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-2 truncate">
                    {doc.document_name}
                  </div>
                </div>
                <a
                  href={`/api/documents/${doc.id}/download`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>{t.view}</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
