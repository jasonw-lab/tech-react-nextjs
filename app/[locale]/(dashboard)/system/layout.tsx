import { ShieldAlert } from 'lucide-react';
import { canManageSystem } from '@/lib/auth/authorization';
import { getCurrentUser } from '@/lib/auth/current-user';

export default async function SystemLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!canManageSystem(user)) {
    return (
      <section className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <ShieldAlert className="h-10 w-10 text-destructive" aria-hidden="true" />
        <h1 className="text-xl font-semibold">権限がありません</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          システム管理機能を利用する権限がありません。必要な場合は管理者へお問い合わせください。
        </p>
      </section>
    );
  }

  return children;
}
