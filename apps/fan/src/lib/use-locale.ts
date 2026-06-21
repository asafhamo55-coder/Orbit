import { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import { getDirection, type Locale } from '@orbit/i18n';
import i18n from './i18n';

/** Locale control: flips i18next language and, on web, the document direction. */
export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>((i18n.language as Locale) ?? 'en');

  const setLocale = useCallback((next: Locale) => {
    void i18n.changeLanguage(next);
    setLocaleState(next);
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.lang = next;
      document.documentElement.dir = getDirection(next);
    }
  }, []);

  return { locale, setLocale, dir: getDirection(locale) };
}
