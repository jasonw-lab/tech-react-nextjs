'use client';

import { Header } from '@/components/layout/header';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/app-store';
import { TESTIDS } from '@/lib/testing/testids';
import type { UserInfo } from '@/types/api';

interface MainContentProps {
  user?: Pick<UserInfo, 'username' | 'nickname' | 'avatar'>;
  children: React.ReactNode;
}

export function MainContent({ user, children }: MainContentProps) {
  const { sidebarCollapsed } = useAppStore();

  return (
    <div
      className={cn(
        'flex flex-1 flex-col overflow-hidden transition-all duration-300',
        sidebarCollapsed ? 'ml-16' : 'ml-64'
      )}
    >
      <Header user={user} />
      <main data-testid={TESTIDS.LAYOUT_MAIN} className="flex-1 overflow-auto p-4 space-y-4">
        {children}
      </main>
    </div>
  );
}
