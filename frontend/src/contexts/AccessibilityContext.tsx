import React, { createContext, useContext, useState, useEffect } from 'react';

type TextSize = 'normal' | 'large' | 'extra-large';
type ThemeMode = 'light' | 'dark';

interface AccessibilityContextType {
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  highContrast: boolean;
  setHighContrast: (enabled: boolean) => void;
  toggleHighContrast: () => void;
  ttsSpeed: number;
  setTtsSpeed: (speed: number) => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [textSize, setTextSizeState] = useState<TextSize>(() => {
    return (localStorage.getItem('voicecare_text_size') as TextSize) || 'normal';
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem('voicecare_theme') as ThemeMode) || 'light';
  });

  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    return localStorage.getItem('voicecare_high_contrast') === 'true';
  });

  const [ttsSpeed, setTtsSpeedState] = useState<number>(() => {
    const val = localStorage.getItem('voicecare_tts_speed');
    return val ? parseFloat(val) : 1.0;
  });

  const setTextSize = (size: TextSize) => {
    setTextSizeState(size);
    localStorage.setItem('voicecare_text_size', size);
  };

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    localStorage.setItem('voicecare_theme', newTheme);
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const setHighContrast = (enabled: boolean) => {
    setHighContrastState(enabled);
    localStorage.setItem('voicecare_high_contrast', String(enabled));
  };

  const toggleHighContrast = () => {
    setHighContrast(!highContrast);
  };

  const setTtsSpeed = (speed: number) => {
    setTtsSpeedState(speed);
    localStorage.setItem('voicecare_tts_speed', String(speed));
  };

  // Sync classes to <html> root element
  useEffect(() => {
    const root = document.documentElement;

    // Text size
    root.classList.remove('text-size-normal', 'text-size-large', 'text-size-extra-large');
    root.classList.add(`text-size-${textSize}`);

    // Dark theme
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // High contrast
    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
  }, [textSize, theme, highContrast]);

  return (
    <AccessibilityContext.Provider
      value={{
        textSize,
        setTextSize,
        theme,
        setTheme,
        toggleTheme,
        highContrast,
        setHighContrast,
        toggleHighContrast,
        ttsSpeed,
        setTtsSpeed
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = (): AccessibilityContextType => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};
