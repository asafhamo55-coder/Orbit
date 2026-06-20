import { notFound } from 'next/navigation';
import { resolveTenantBySlug } from '@orbit/tenant';
import { TenantProvider } from '@/providers/tenant-provider';
import { ConsoleShell } from '@/components/shell/console-shell';

export default async function TenantLayout({
  params,
  children,
}: {
  params: Promise<{ tenant: string }>;
  children: React.ReactNode;
}) {
  const { tenant } = await params;
  if (!resolveTenantBySlug(tenant)) notFound();

  return (
    <TenantProvider slug={tenant}>
      <ConsoleShell tenantSlug={tenant}>{children}</ConsoleShell>
    </TenantProvider>
  );
}
