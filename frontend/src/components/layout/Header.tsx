import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage, LANGUAGE_NAMES } from '../../contexts/LanguageContext';
import { useActiveProfile } from '../../contexts/ActiveProfileContext';
import { useAccessibility } from '../../contexts/AccessibilityContext';
import { LanguageCode } from '../../types';
import {
  Globe,
  Users,
  Eye,
  LogOut,
  Moon,
  Sun,
  Activity,
  ChevronDown,
  Plus,
  Type,
  Volume2
} from 'lucide-react';

interface HeaderProps {
  onOpenVoiceAssistant: () => void;
  onOpenFamilyModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenVoiceAssistant, onOpenFamilyModal }) => {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { profiles, activeProfile, setActiveProfileId } = useActiveProfile();
  const {
    textSize,
    setTextSize,
    theme,
    toggleTheme,
    highContrast,
    toggleHighContrast,
    ttsSpeed,
    setTtsSpeed
  } = useAccessibility();

  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showAccessibilityMenu, setShowAccessibilityMenu] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-teal-100 dark:border-slate-800 transition-colors">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* Brand / Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-teal-700 text-white flex items-center justify-center shadow-md shadow-teal-700/20">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-black tracking-tight text-teal-900 dark:text-white">
                VoiceCare
              </span>
              <span className="hidden sm:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 border border-teal-200/50 dark:border-teal-800">
                AI Health
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
              Your Health. Your Language. Your Voice.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Active Family Profile Selector */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowLangMenu(false);
                setShowAccessibilityMenu(false);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-200 dark:border-slate-700 bg-teal-50/50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold hover:bg-teal-100/50 dark:hover:bg-slate-700 transition-colors"
              aria-label="Select family profile"
            >
              <Users className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span className="max-w-[90px] sm:max-w-[120px] truncate">
                {activeProfile ? `${activeProfile.name} (${activeProfile.relationship})` : 'Profile'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-teal-100 dark:border-slate-700 p-2 z-50 animate-fade-in">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1.5">
                  Family Health Profiles
                </div>
                {profiles.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setActiveProfileId(p.id);
                      setShowProfileMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between ${
                      activeProfile?.id === p.id
                        ? 'bg-teal-700 text-white font-bold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span>{p.name}</span>
                    <span className="text-[11px] opacity-75">{p.relationship}</span>
                  </button>
                ))}
                {onOpenFamilyModal && (
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      onOpenFamilyModal();
                    }}
                    className="w-full mt-1.5 pt-2 border-t border-slate-100 dark:border-slate-700 text-left px-3 py-1.5 rounded-xl text-xs font-semibold text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-slate-700 flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Manage Profiles</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowLangMenu(!showLangMenu);
                setShowProfileMenu(false);
                setShowAccessibilityMenu(false);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              title="Select Language"
              aria-label="Select preferred language"
            >
              <Globe className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>{LANGUAGE_NAMES[language]?.native || 'Language'}</span>
              <ChevronDown className="w-3 h-3 opacity-50" />
            </button>

            {showLangMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-teal-100 dark:border-slate-700 p-2 z-50 animate-fade-in">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1.5">
                  Choose Language
                </div>
                {(Object.keys(LANGUAGE_NAMES) as LanguageCode[]).map(code => (
                  <button
                    key={code}
                    onClick={() => {
                      setLanguage(code);
                      setShowLangMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between ${
                      language === code
                        ? 'bg-teal-700 text-white font-bold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span>{LANGUAGE_NAMES[code].native}</span>
                    <span className="text-[11px] opacity-75">{LANGUAGE_NAMES[code].label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Accessibility Settings Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowAccessibilityMenu(!showAccessibilityMenu);
                setShowLangMenu(false);
                setShowProfileMenu(false);
              }}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              title="Accessibility & Display"
              aria-label="Accessibility options"
            >
              <Eye className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            </button>

            {showAccessibilityMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-teal-100 dark:border-slate-700 p-3 z-50 animate-fade-in space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-1 border-b border-slate-100 dark:border-slate-700">
                  Accessibility Preferences
                </div>

                {/* Text Size Scale */}
                <div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1">
                    <Type className="w-3.5 h-3.5" />
                    <span>Text Size</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(['normal', 'large', 'extra-large'] as const).map(size => (
                      <button
                        key={size}
                        onClick={() => setTextSize(size)}
                        className={`py-1 text-xs rounded-lg font-medium capitalize ${
                          textSize === size
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {size === 'extra-large' ? 'XL' : size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* High Contrast Mode */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    High Contrast
                  </span>
                  <button
                    onClick={toggleHighContrast}
                    className={`w-10 h-6 rounded-full transition-colors relative ${
                      highContrast ? 'bg-teal-700' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                    aria-label="Toggle high contrast"
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                        highContrast ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Theme Mode */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Dark Mode
                  </span>
                  <button
                    onClick={toggleTheme}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200"
                    aria-label="Toggle dark mode"
                  >
                    {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                  </button>
                </div>

                {/* Voice Speed */}
                <div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Voice Speed</span>
                    </span>
                    <span className="text-xs font-bold text-teal-700 dark:text-teal-400">{ttsSpeed}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.8"
                    max="1.3"
                    step="0.1"
                    value={ttsSpeed}
                    onChange={e => setTtsSpeed(parseFloat(e.target.value))}
                    className="w-full accent-teal-700"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Logout Button */}
          {user && (
            <button
              onClick={logout}
              className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
              title={t.logout}
              aria-label={t.logout}
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
