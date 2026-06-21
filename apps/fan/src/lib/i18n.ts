import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { messages } from '@orbit/i18n';

/** Shared catalogs from @orbit/i18n drive both web and native (§6). */
if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: {
      en: { translation: messages.en },
      he: { translation: messages.he },
    },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    returnNull: false,
  });
}

export default i18n;
