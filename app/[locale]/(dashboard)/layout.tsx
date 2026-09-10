import { redirect } from '@/i18n/navigation';
import { setRequestLocale } from 'next-intl/server';
import { Sidebar } from '@/components/layout/sidebar';
import { MainContent } from '@/components/layout/main-content';
import { AppStoreHydration } from '@/components/providers/app-store-hydration';
import { BackendApiError } from '@/lib/api/result';
import { getCurrentUser } from '@/lib/auth/current-user';

interface DashboardLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function DashboardLayout({ children, params }: DashboardLayoutProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  let user;
  try {
    user = await getCurrentUser();
  } catch (error) {
    if (error instanceof BackendApiError && error.status === 401) {
      redirect({ href: { pathname: '/login', query: { redirect: '/' } }, locale });
    }
    throw error;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-surface">
      <AppStoreHydration />
      <Sidebar user={user} />
      <MainContent user={user}>{children}</MainContent>
    </div>
  );
}
