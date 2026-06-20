import en from './messages/en.json';
import he from './messages/he.json';

export type Locale = 'en' | 'he';
export type Direction = 'ltr' | 'rtl';

/** Message catalogs, namespaced by feature; consumed by web + native. */
export const messages = { en, he } as const;

/** Shape of a catalog (English is the canonical reference). */
export type Messages = typeof en;

export const LOCALES: Locale[] = ['en', 'he'];

const RTL_LOCALES = new Set<Locale>(['he']);

/** Reading direction for a locale — drives `dir`/`I18nManager` (§6). */
export function getDirection(locale: Locale): Direction {
  return RTL_LOCALES.has(locale) ? 'rtl' : 'ltr';
}

export function isRtl(locale: Locale): boolean {
  return getDirection(locale) === 'rtl';
}

export function getMessages(locale: Locale): Messages {
  return messages[locale];
}

/** Human label for a locale in its own script. */
export function localeLabel(locale: Locale): string {
  return locale === 'he' ? 'עברית' : 'English';
}
