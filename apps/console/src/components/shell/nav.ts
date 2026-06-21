import {
  LayoutDashboard,
  Building2,
  Radio,
  PackageOpen,
  Users,
  IdCard,
  Receipt,
  Sparkles,
  BarChart3,
  Bell,
  Settings,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  key: string;
  /** Sub-path under /t/[tenant]. */
  href: string;
  /** i18n key under console.nav. */
  labelKey: string;
  icon: LucideIcon;
}

export const NAV: NavItem[] = [
  { key: 'dashboard', href: 'dashboard', labelKey: 'console.nav.dashboard', icon: LayoutDashboard },
  { key: 'tenants', href: 'tenants', labelKey: 'console.nav.tenants', icon: Building2 },
  { key: 'network', href: 'network', labelKey: 'console.nav.network', icon: Radio },
  { key: 'catalog', href: 'catalog', labelKey: 'console.nav.catalog', icon: PackageOpen },
  { key: 'subscriptions', href: 'subscriptions', labelKey: 'console.nav.subscriptions', icon: Users },
  { key: 'subscribers', href: 'subscribers', labelKey: 'console.nav.subscribers', icon: IdCard },
  { key: 'billing', href: 'billing', labelKey: 'console.nav.billing', icon: Receipt },
  { key: 'engagement', href: 'engagement', labelKey: 'console.nav.engagement', icon: Sparkles },
  { key: 'notifications', href: 'notifications', labelKey: 'console.nav.notifications', icon: Bell },
  { key: 'analytics', href: 'analytics', labelKey: 'console.nav.analytics', icon: BarChart3 },
  { key: 'settings', href: 'settings', labelKey: 'console.nav.settings', icon: Settings },
];
