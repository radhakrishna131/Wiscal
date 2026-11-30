import React, { useState } from 'react';
import { LanguageProvider } from './contexts/LanguageContext';
import { AccessibilityProvider } from './contexts/AccessibilityContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ActiveProfileProvider } from './contexts/ActiveProfileContext';

import { Header } from './components/layout/Header';
import { BottomNav, NavTab } from './components/layout/BottomNav';
import { ReminderBanner } from './components/reminders/ReminderBanner';
import { VoiceAssistantModal } from './components/voice/VoiceAssistantModal';

import { Dashboard } from './pages/Dashboard';
import { MedicalHistory } from './pages/MedicalHistory';
import { Medications } from './pages/Medications';
import { Reminders } from './pages/Reminders';
import { Documents } from './pages/Documents';
import { SearchHealth } from './pages/SearchHealth';
import { FamilyProfiles } from './pages/FamilyProfiles';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

const MainApp: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);
  const [showFamilyModal, setShowFamilyModal] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-teal-50 dark:bg-slate-900">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-teal-200 border-t-teal-700 animate-spin" />
          <span className="text-xs font-bold text-teal-800 dark:text-teal-300">
            VoiceCare is starting...
          </span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (authMode === 'register') {
      return <Register onSwitchToLogin={() => setAuthMode('login')} />;
    }
    return <Login onSwitchToRegister={() => setAuthMode('register')} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Sticky Due Reminder Notification Alert */}
      <ReminderBanner />

      {/* Top Header */}
      <Header
        onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)}
        onOpenFamilyModal={() => setShowFamilyModal(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto">
        {currentTab === 'dashboard' && (
          <Dashboard
            onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)}
            onNavigateTab={tab => setCurrentTab(tab)}
          />
        )}
        {currentTab === 'records' && (
          <MedicalHistory onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)} />
        )}
        {currentTab === 'medicines' && (
          <Medications onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)} />
        )}
        {currentTab === 'reminders' && (
          <Reminders onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)} />
        )}
        {currentTab === 'documents' && <Documents />}
        {currentTab === 'search' && (
          <SearchHealth onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)} />
        )}
      </main>

      {/* Family Profiles Modal */}
      {showFamilyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-teal-100 dark:border-slate-700 max-h-[90vh] overflow-y-auto relative">
            <button
              onClick={() => setShowFamilyModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full"
            >
              ✕
            </button>
            <FamilyProfiles />
          </div>
        </div>
      )}

      {/* Central Reusable Voice Assistant Modal */}
      <VoiceAssistantModal
        isOpen={isVoiceAssistantOpen}
        onClose={() => setIsVoiceAssistantOpen(false)}
        onSuccess={() => {
          // Can refresh current tab or reload state
        }}
      />

      {/* Fixed Bottom Navigation */}
      <BottomNav
        currentTab={currentTab}
        onSelectTab={tab => setCurrentTab(tab)}
        onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)}
      />
    </div>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <AccessibilityProvider>
        <AuthProvider>
          <ActiveProfileProvider>
            <MainApp />
          </ActiveProfileProvider>
        </AuthProvider>
      </AccessibilityProvider>
    </LanguageProvider>
  );
}
