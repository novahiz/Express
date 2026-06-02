import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import fr from './locales/fr.json';
import en from './locales/en.json';

const resources = {
  fr: { translation: fr },
  en: { translation: en },
};

const LOCALE_STORAGE_KEY = 'express-locale';

export async function getSavedLocale(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    return null;
  }
}

export async function saveLocale(locale: string): Promise<void> {
  try {
    await AsyncStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // silently fail
  }
}

const systemLocale = Localization.getLocales()[0]?.languageCode || 'fr';
const supported = ['fr', 'en'];
const defaultLocale = supported.includes(systemLocale) ? systemLocale : 'fr';

// Initialize with system locale (will be overridden by saved locale if present)
i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: defaultLocale,
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false,
    },
    compatibilityJSON: 'v4',
  });

// Load saved locale asynchronously
getSavedLocale().then((saved) => {
  if (saved && supported.includes(saved) && saved !== i18n.language) {
    i18n.changeLanguage(saved);
  }
});

export default i18n;
