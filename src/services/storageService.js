import localforage from 'localforage';

const STORAGE_KEYS = {
  TRANSLATIONS: 'vocabulary-app-translations',
  PREFERENCES: 'vocabulary-app-preferences',
  CATEGORIES: 'vocabulary-app-categories',
  PROGRESS: 'vocabulary-app-progress'
};

export const storageService = {
  async saveTranslations(translations) {
    try {
      await localforage.setItem(STORAGE_KEYS.TRANSLATIONS, translations);
    } catch (error) {
      console.error('Error saving translations:', error);
    }
  },

  async getTranslations() {
    try {
      const translations = await localforage.getItem(STORAGE_KEYS.TRANSLATIONS);
      return translations || [];
    } catch (error) {
      console.error('Error loading translations:', error);
      return [];
    }
  },

  async getCustomCategories() {
    try {
      const categories = await localforage.getItem(STORAGE_KEYS.CATEGORIES);
      return categories || [];
    } catch (error) {
      console.error('Error loading custom categories:', error);
      return [];
    }
  },

  async saveCustomCategories(categories) {
    try {
      await localforage.setItem(STORAGE_KEYS.CATEGORIES, categories);
    } catch (error) {
      console.error('Error saving custom categories:', error);
    }
  },

  async saveUserPreferences(preferences) {
    try {
      await localforage.setItem(STORAGE_KEYS.PREFERENCES, preferences);
    } catch (error) {
      console.error('Error saving preferences:', error);
    }
  },

  async getUserPreferences() {
    try {
      const preferences = await localforage.getItem(STORAGE_KEYS.PREFERENCES);
      return preferences || {
        theme: 'light',
        dailyGoal: 10,
        notificationsEnabled: true,
        autoPlayAudio: true,
        showTransliteration: false,
        defaultSourceLanguage: 'en',
        defaultTargetLanguage: 'es',
        difficulty: 'beginner',
        practiceMethod: 'spaced',
      };
    } catch (error) {
      console.error('Error loading preferences:', error);
      return {};
    }
  },

  async saveProgress(progress) {
    try {
      await localforage.setItem(STORAGE_KEYS.PROGRESS, progress);
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  },

  async getProgress() {
    try {
      const progress = await localforage.getItem(STORAGE_KEYS.PROGRESS);
      return progress || {
        streak: 0,
        lastPracticeDate: null,
        wordsLearned: 0,
        practiceHistory: [],
        achievements: []
      };
    } catch (error) {
      console.error('Error loading progress:', error);
      return {};
    }
  },

  async clearAllData() {
    try {
      await Promise.all([
        localforage.removeItem(STORAGE_KEYS.TRANSLATIONS),
        localforage.removeItem(STORAGE_KEYS.PREFERENCES),
        localforage.removeItem(STORAGE_KEYS.CATEGORIES),
        localforage.removeItem(STORAGE_KEYS.PROGRESS)
      ]);
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  }
};