import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en/translation.json';
import fr from './locales/fr/translation.json';
import ar from './locales/ar/translation.json';
import de from './locales/de/translation.json';

const resources = { en: { translation: en }, fr: { translation: fr }, ar: { translation: ar }, de: { translation: de } };

function applyDir(lng) {
  const isRTL = lng === 'ar';
  const dir = isRTL ? 'rtl' : 'ltr';
  document.documentElement.dir = dir;
  document.documentElement.lang = lng;
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    supportedLngs: ['en','fr','ar','de'],
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage','querystring','navigator','htmlTag'],
      caches: ['localStorage']
    }
  });

applyDir(i18n.resolvedLanguage || 'en');
i18n.on('languageChanged', (lng) => {
  try { localStorage.setItem('i18nextLng', lng); } catch {}
  applyDir(lng);
});

export default i18n;
