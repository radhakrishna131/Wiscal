import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Home, FileText, Pill, Bell, Folder, Search, Mic } from 'lucide-react';

export type NavTab = 'dashboard' | 'records' | 'medicines' | 'reminders' | 'documents' | 'search';

interface BottomNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenVoiceAssistant: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onSelectTab,
  onOpenVoiceAssistant
}) => {
  const { t } = useLanguage();

  const navItems = [
    { id: 'dashboard' as NavTab, label: t.nav_home, icon: Home },
    { id: 'records' as NavTab, label: t.nav_records, icon: FileText },
    { id: 'medicines' as NavTab, label: t.nav_meds, icon: Pill },
    { id: 'reminders' as NavTab, label: t.nav_reminders, icon: Bell },
    { id: 'documents' as NavTab, label: t.nav_documents, icon: Folder },
    { id: 'search' as NavTab, label: t.nav_search, icon: Search }
  ];

  return (
    <>
      {/* Floating Center Mic Button on Mobile */}
      <div className="fixed bottom-16 right-4 sm:bottom-20 sm:right-6 z-40">
        <button
          onClick={onOpenVoiceAssistant}
          className="flex items-center gap-2 px-4 py-3 bg-teal-700 hover:bg-teal-800 text-white rounded-full shadow-2xl shadow-teal-900/40 font-bold text-sm transition-transform active:scale-95 border-2 border-teal-200/40"
          aria-label="Talk to VoiceCare"
        >
          <Mic className="w-5 h-5 animate-pulse" />
          <span className="hidden sm:inline">Talk to VoiceCare</span>
        </button>
      </div>

      {/* Fixed Bottom Bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-teal-100 dark:border-slate-800 shadow-lg"
        aria-label="Main Navigation"
      >
        <div className="max-w-6xl mx-auto flex items-center justify-around px-1 py-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex-1 py-2 px-1 flex flex-col items-center justify-center gap-1 transition-colors min-h-[52px] ${
                  isActive
                    ? 'text-teal-700 dark:text-teal-400 font-bold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
                <span className="text-[10px] sm:text-xs truncate max-w-[64px]">
                  {item.label}
                </span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-700 dark:bg-teal-400 mt-[-2px]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
