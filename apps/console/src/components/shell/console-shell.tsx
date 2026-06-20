import { Sidebar } from './sidebar';
import { Topbar } from './topbar';
import { CopilotDock } from '@/components/agents/copilot-dock';

export function ConsoleShell({
  tenantSlug,
  children,
}: {
  tenantSlug: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <Sidebar tenantSlug={tenantSlug} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 p-6">{children}</main>
      </div>
      <CopilotDock />
    </div>
  );
}
