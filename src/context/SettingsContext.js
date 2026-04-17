import React, { createContext, useContext, useState, useEffect } from 'react';
import { storageService } from '../services/storageService';

const SettingsContext = createContext();

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    theme: 'light',
    dailyGoal: 10,
    notificationsEnabled: true,
    autoPlayAudio: true,
    showTransliteration: false,
    defaultSourceLanguage: 'en',
    defaultTargetLanguage: 'es',
    difficulty: 'beginner',
    practiceMethod: 'spaced',
  });

  useEffect(() => {
    const loadSettings = async () => {
      const savedSettings = await storageService.getUserPreferences();
      if (savedSettings) {
        setSettings(prev => ({ ...prev, ...savedSettings }));
      }
    };
    loadSettings();
  }, []);

  const updateSettings = (newSettings) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      storageService.saveUserPreferences(updated);
      return updated;
    });
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export default SettingsContext;