import prisma from '@/lib/prisma';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/auth';
import PrintButton from '@/components/dashboard/print-button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Dumbbell, Calendar, User } from 'lucide-react';
import Link from 'next/link';

export const revalidate = 0;

export default async function HomeExercisePlanPage({ params }: { params: { id: string } }) {
  const { id } = await params;
  const session = await auth();

  if (!session || !session.user) {
    redirect('/login');
  }

  const userRole = session.user.role?.toLowerCase();
  if (userRole !== 'physio' && userRole !== 'super_admin') {
    return (
      <div className="max-w-md mx-auto mt-12 p-8 border border-rose-200 bg-rose-50/20 text-center rounded-xl">
        <h2 className="text-xl font-bold text-rose-700 mb-2">Access Denied</h2>
        <p className="text-sm text-rose-600 mb-4">You do not have clinical permissions to access this patient's exercise sheet.</p>
        <Link href="/dashboard" className="text-sm font-semibold text-primary hover:text-primary/80">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      patient: true,
      physiotherapist: true,
      assessment: true,
    }
  });

  if (!booking || !booking.assessment) {
    notFound();
  }

  // Record report download log
  let profileId: string | null = null;
  if (session.user.email) {
    const profile = await prisma.user.findUnique({
      where: { email: session.user.email }
    });
    if (profile) {
      profileId = profile.id;
    }
  }

  await prisma.reportDownload.create({
    data: {
      patient_id: booking.patient_id,
      report_type: 'home_exercise',
      downloaded_by: profileId
    }
  }).catch(e => console.error("Failed to log report download:", e));

  const assessment = booking.assessment;
  const patient = booking.patient;

  return (
    <div className="space-y-6 max-w-3xl mx-auto p-4 md:p-8 print:p-0 print:max-w-full">
      
      {/* Print Control Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-5 print:hidden">
        <div className="flex items-center gap-2">
          <Link href={`/dashboard/booking/${booking.id}`}>
            <Button variant="outline" size="sm" className="h-9">
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Case File
            </Button>
          </Link>
          <Badge variant="outline" className="text-primary border-primary/20">
            Home Exercise Sheet
          </Badge>
        </div>
        <PrintButton />
      </div>

      {/* Exercise Sheet Document Container */}
      <Card className="border shadow-lg p-8 md:p-12 bg-white text-zinc-900 border-zinc-200 dark:bg-white dark:text-zinc-900 dark:border-zinc-250 print:border-none print:shadow-none print:p-0">
        <CardContent className="p-0 space-y-8">
          
          {/* Header */}
          <div className="text-center border-b-2 border-zinc-900 pb-6">
            <h1 className="text-2xl font-black tracking-wider text-zinc-900 uppercase">
              Physiocare Rehabilitation Clinic
            </h1>
            <p className="text-xs text-zinc-500 uppercase tracking-widest mt-1">
              Personalized Prescription Exercise Program
            </p>
            <div className="grid grid-cols-3 gap-2 mt-4 text-[10px] text-zinc-650 max-w-lg mx-auto border-t border-zinc-150 pt-2 border-dotted">
              <div>Phone: +91 98765 43210</div>
              <div>Email: clinical@physiocare.com</div>
              <div>Address: Sector 15, GCU Metro</div>
            </div>
          </div>

          <div className="text-center bg-primary/10 p-4 rounded-xl border border-primary/20">
            <h2 className="text-lg font-black uppercase tracking-wider text-primary flex items-center justify-center gap-2">
              <Dumbbell className="w-5 h-5 shrink-0" />
              Prescribed Home Exercise Plan
            </h2>
            <p className="text-xs text-primary/80 mt-0.5">Please perform these therapeutic exercises daily as directed by your clinician.</p>
          </div>

          {/* Patient Details */}
          <div className="grid grid-cols-2 border border-zinc-300 rounded-lg overflow-hidden text-xs divide-x divide-zinc-300">
            <div className="p-2.5 bg-zinc-50/30 space-y-1">
              <p className="text-zinc-450 font-semibold uppercase text-[9px]">Patient Name</p>
              <p className="font-bold text-sm text-zinc-800">{patient.name}</p>
            </div>
            <div className="p-2.5 bg-zinc-50/30 space-y-1">
              <p className="text-zinc-450 font-semibold uppercase text-[9px]">Attending Physiotherapist</p>
              <p className="font-bold text-sm text-zinc-800">{booking.physiotherapist?.name || 'Unassigned Therapist'}</p>
            </div>
            <div className="p-2.5 space-y-1">
              <p className="text-zinc-450 font-semibold uppercase text-[9px]">Reg ID</p>
              <p className="font-semibold text-zinc-700">#{patient.reg_number}</p>
            </div>
            <div className="p-2.5 space-y-1">
              <p className="text-zinc-450 font-semibold uppercase text-[9px]">Date Prescribed</p>
              <p className="font-semibold text-zinc-700">{new Date(assessment.updatedAt).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Exercise Content Box */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-primary uppercase tracking-widest">
              Daily Activity & Exercise Instructions:
            </h3>
            {assessment.home_exercises ? (
              <div className="p-6 rounded-xl border border-zinc-250 bg-zinc-50/15 text-sm text-zinc-850 whitespace-pre-line leading-relaxed min-h-[250px]">
                {assessment.home_exercises}
              </div>
            ) : (
              <div className="p-6 rounded-xl border border-dashed border-zinc-300 text-center py-12 text-zinc-400 italic text-xs">
                No home exercise plan has been written for this patient yet.
              </div>
            )}
          </div>

          {/* Clinical Advice Box */}
          <div className="p-4 rounded-xl border border-amber-100 bg-amber-50/30 text-[11px] text-amber-900 space-y-1.5 break-inside-avoid">
            <p className="font-bold uppercase tracking-wider flex items-center gap-1 text-amber-800">
              ⚠️ CLINICAL SAFETY INFORMATION:
            </p>
            <p className="leading-relaxed opacity-95">
              If you experience any sudden pain, dizziness, breathlessness, or increased joint throbbing during these exercises, stop immediately. Take deep breaths, rest, and contact your attending physiotherapist at Physiocare Clinic right away.
            </p>
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-8 border-t border-zinc-200 pt-10 text-center text-xs break-inside-avoid">
            <div className="space-y-12">
              <div className="w-32 border-b border-zinc-800 mx-auto"></div>
              <div>
                <p className="font-bold text-zinc-800">{booking.physiotherapist?.name || 'Physiotherapist'}</p>
                <p className="text-[10px] text-zinc-450 uppercase">Attending Clinician Signature</p>
              </div>
            </div>
            <div className="space-y-12">
              <div className="w-32 border-b border-zinc-800 mx-auto"></div>
              <div>
                <p className="font-bold text-zinc-800">Physiocare Clinic</p>
                <p className="text-[10px] text-zinc-450 uppercase">Clinical Verification stamp</p>
              </div>
            </div>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
