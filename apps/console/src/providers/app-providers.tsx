'use client';

import { useEffect, useRef, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NextIntlClientProvider } from 'next-intl';
import { getDirection, messages, type Locale } from '@orbit/i18n';
import { useUiStore } from '@/lib/ui-store';

/**
 * Client root: TanStack Query + next-intl. Locale lives in the UI store and
 * flips language + direction live, with no reload (§6). The cookie keeps the
 * choice across navigations so SSR renders the right `dir` first.
 */
export function AppProviders({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false } },
      }),
  );
  const locale = useUiStore((s) => s.locale);
  const setLocale = useUiStore((s) => s.setLocale);
  const hydrated = useRef(false);

  // Seed the store from the server-resolved locale exactly once.
  if (!hydrated.current) {
    hydrated.current = true;
    if (locale !== initialLocale) setLocale(initialLocale);
  }

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getDirection(locale);
    document.cookie = `orbit-locale=${locale}; path=/; max-age=31536000; samesite=lax`;
  }, [locale]);

  return (
    <QueryClientProvider client={client}>
      <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="UTC">
        {children}
      </NextIntlClientProvider>
    </QueryClientProvider>
  );
}
