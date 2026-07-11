import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import PhysioManager from '@/components/settings/physio-manager';

export const revalidate = 0;

export default async function SettingsPage() {
  const session = await auth();

  // Enforce SUPER_ADMIN access
  if (!session?.user || session.user.role !== 'SUPER_ADMIN') {
    redirect('/dashboard');
  }

  const physios = await prisma.physiotherapist.findMany({
    orderBy: { name: 'asc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Clinic Settings</h1>
        <p className="text-gray-500">Configure clinic profile and manage therapists.</p>
      </div>

      <PhysioManager initialPhysios={physios} />
    </div>
  );
}
