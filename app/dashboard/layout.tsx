import { auth } from '@/auth';
import { DashboardSidebar } from '@/components/layout/dashboard-sidebar';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden font-sans transition-colors duration-300">
      <DashboardSidebar user={session.user} />
      <div className="flex-1 overflow-y-auto bg-background/40">
        <main className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
