import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getDirection, type Locale } from '@orbit/i18n';
import { AppProviders } from '@/providers/app-providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'ORBIT · Operator Console',
  description: 'MVNO-in-a-Box — launch and run a branded mobile network.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const locale = (cookieStore.get('orbit-locale')?.value as Locale) ?? 'en';

  return (
    <html lang={locale} dir={getDirection(locale)} suppressHydrationWarning>
      <body className="font-body antialiased">
        <AppProviders initialLocale={locale}>{children}</AppProviders>
      </body>
    </html>
  );
}
