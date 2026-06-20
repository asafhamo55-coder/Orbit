import { redirect } from 'next/navigation';
import { defaultTenant } from '@orbit/tenant';

/** Single deploy, path-based tenant routing — land on the default tenant (§5). */
export default function RootPage() {
  redirect(`/t/${defaultTenant().slug}/dashboard`);
}
