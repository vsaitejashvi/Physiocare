import prisma from '@/lib/prisma';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, Calendar, FileText, UserPlus, 
  CreditCard, ChevronRight, Download, Activity, Clock 
} from 'lucide-react';
import Link from 'next/link';

interface TimelineEvent {
  id: string;
  type: 'registration' | 'booking' | 'assessment' | 'followup' | 'payment' | 'download';
  title: string;
  description: string;
  date: Date;
  details?: string;
  link?: string;
}

export const revalidate = 0;

export default async function PatientTimelinePage({ params }: { params: { id: string } }) {
  const { id } = await params;
  const session = await auth();

  if (!session || !session.user) {
    redirect('/login');
  }

  const userRole = session.user.role?.toLowerCase();
  
  // Fetch patient details and associated history
  const patient = await prisma.patient.findUnique({
    where: { id },
    include: {
      bookings: {
        include: {
          physiotherapist: true,
          package: true,
        },
        orderBy: { created_at: 'desc' }
      },
      assessments: {
        include: {
          body_chart_markers: true,
        }
      },
      packages: {
        include: {
          follow_ups: true,
        }
      },
      payments: {
        orderBy: { created_at: 'desc' }
      },
      report_downloads: {
        orderBy: { downloaded_at: 'desc' }
      }
    }
  });

  if (!patient) {
    notFound();
  }

  // Physio Role clinical check: can only see their own accepted cases
  if (userRole === 'physio') {
    // Resolve logged in therapist profile
    const therapist = await prisma.physiotherapist.findFirst({
      where: { name: session.user.name || '' }
    });
    const ownPatient = patient.bookings.some(b => b.physiotherapistId === therapist?.id);
    if (!ownPatient) {
      return (
        <div className="max-w-md mx-auto mt-12 p-8 border border-rose-250 bg-rose-50/20 text-center rounded-xl">
          <h2 className="text-xl font-bold text-rose-700 mb-2">Clinical Gatekeeper</h2>
          <p className="text-sm text-rose-600 mb-4">You are not the assigned therapist for this patient's case file. Access restricted.</p>
          <Link href="/dashboard" className="text-sm font-semibold text-primary hover:text-primary/80">
            Return to Dashboard
          </Link>
        </div>
      );
    }
  }

  // Construct timeline array
  const events: TimelineEvent[] = [];

  // 1. Patient Registration Event
  events.push({
    id: `reg-${patient.id}`,
    type: 'registration',
    title: 'Patient Registered',
    description: `Registered as Patient ID: GCU-${patient.reg_number}. Chief complaint recorded: "${patient.chief_complaint}"`,
    date: patient.created_at,
  });

  // 2. Bookings / Appointments
  patient.bookings.forEach((b) => {
    events.push({
      id: `booking-${b.id}`,
      type: 'booking',
      title: 'Appointment Booked',
      description: `Status: ${b.status} (${b.preferred_time_slot || 'Walk-in'}). Attending Therapist: ${b.physiotherapist?.name || 'Shared Clinic Account'}`,
      date: b.created_at,
      details: b.checked_in_at ? `Checked in at: ${new Date(b.checked_in_at).toLocaleTimeString()}` : undefined,
      link: `/dashboard/booking/${b.id}`,
    });
  });

  // 3. Payments
  patient.payments.forEach((pay) => {
    events.push({
      id: `pay-${pay.id}`,
      type: 'payment',
      title: 'Payment Received',
      description: `Amount: ₹${pay.amount} | Method: ${pay.mode}`,
      date: pay.created_at,
      details: pay.utr_reference ? `Transaction Reference: ${pay.utr_reference}` : undefined,
    });
  });

  // 4. Clinical Details - Only visible to physio and super_admin!
  if (userRole !== 'reception_admin') {
    
    // Assessments
    patient.assessments.forEach((asm) => {
      events.push({
        id: `asm-${asm.id}`,
        type: 'assessment',
        title: 'Initial Clinical Assessment Done',
        description: `Chief Complaint: "${asm.chief_complaint || 'N/A'}"`,
        date: asm.created_at,
        details: asm.diagnosis ? `Clinical Diagnosis: ${asm.diagnosis}` : undefined,
        link: `/dashboard/booking/${asm.booking_id}/report`,
      });

      // Track assessment edits/updates as timeline entries
      if (asm.updatedAt.getTime() !== asm.created_at.getTime()) {
        events.push({
          id: `asm-update-${asm.id}`,
          type: 'assessment',
          title: 'Home Exercise Plan Updated',
          description: `HEP clinical notes refreshed.`,
          date: asm.updatedAt,
          link: `/dashboard/booking/${asm.booking_id}/exercises`,
        });
      }
    });

    // Follow-ups
    patient.packages.forEach((pkg) => {
      pkg.follow_ups.forEach((fu) => {
        if (fu.completed_at) {
          events.push({
            id: `fu-${fu.id}`,
            type: 'followup',
            title: `Treatment Day ${fu.day_number} Complete`,
            description: fu.notes || 'Routine follow-up therapy session completed.',
            date: fu.completed_at,
            details: fu.session_start && fu.session_end 
              ? `Session duration: ${Math.max(1, Math.round((new Date(fu.session_end).getTime() - new Date(fu.session_start).getTime()) / 60000))} mins`
              : undefined,
          });
        }
      });
    });

    // Report Downloads
    patient.report_downloads.forEach((dl) => {
      events.push({
        id: `dl-${dl.id}`,
        type: 'download',
        title: `PDF Download Event`,
        description: `Report exported: ${dl.report_type === 'full_report' ? 'Full EMR Summary' : 'Home Exercise Plan'}`,
        date: dl.downloaded_at,
      });
    });
  }

  // Sort chronologically descending
  const sortedEvents = events.sort((a, b) => b.date.getTime() - a.date.getTime());

  // Render icons dynamically
  const getEventStyles = (type: string) => {
    switch (type) {
      case 'registration':
        return { icon: UserPlus, bg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30' };
      case 'booking':
        return { icon: Calendar, bg: 'bg-primary/10 text-primary' };
      case 'assessment':
        return { icon: Activity, bg: 'bg-rose-100 text-rose-700 dark:bg-rose-950/30' };
      case 'followup':
        return { icon: Clock, bg: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30' };
      case 'payment':
        return { icon: CreditCard, bg: 'bg-sky-100 text-sky-700 dark:bg-sky-950/30' };
      default:
        return { icon: Download, bg: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800' };
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Top Banner Navigation */}
      <div className="flex justify-between items-center">
        <Link href="/dashboard/patients">
          <Button variant="outline" size="sm" className="font-semibold text-xs flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Patients
          </Button>
        </Link>
        <Badge variant="outline" className="px-3 py-1 font-semibold text-xs uppercase text-zinc-550 border-zinc-200">
          History Timeline
        </Badge>
      </div>

      {/* Patient demographics summary */}
      <Card className="border border-zinc-200 dark:border-zinc-800">
        <CardHeader className="bg-zinc-50/50 dark:bg-zinc-900/30 pb-4">
          <CardTitle className="text-xl">Patient Profile: {patient.name}</CardTitle>
          <CardDescription>
            Reg Number: GCU-{patient.reg_number} | Contact: {patient.phone} | Age: {patient.age} years
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Chronological Timeline Container */}
      <Card className="border border-zinc-200 dark:border-zinc-800">
        <CardHeader>
          <CardTitle>Case File History Timeline</CardTitle>
          <CardDescription>
            {userRole === 'reception_admin' 
              ? 'Operational visit history log (Clinical notes hidden for administrative security).' 
              : 'Chronological timeline of registrations, assessments, follow-ups, and payments.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 md:p-8">
          
          <div className="relative border-l border-zinc-200 dark:border-zinc-800 ml-4 md:ml-6 space-y-8 pb-4">
            
            {sortedEvents.map((evt) => {
              const styles = getEventStyles(evt.type);
              const IconComponent = styles.icon;

              return (
                <div key={evt.id} className="relative pl-8 md:pl-10 group">
                  
                  {/* Bubble node Icon */}
                  <span className={`absolute -left-4 md:-left-5 top-0.5 rounded-full p-2 flex items-center justify-center shrink-0 border border-white dark:border-zinc-950 ${styles.bg}`}>
                    <IconComponent className="w-4 h-4" />
                  </span>

                  {/* Bubble Content */}
                  <div className="space-y-1.5 p-4 rounded-xl border border-zinc-150 bg-white dark:bg-zinc-950 dark:border-zinc-850 hover:shadow-md transition-all">
                    
                    {/* Event title and timestamp */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-zinc-100 dark:border-zinc-900 pb-1.5">
                      <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-50">{evt.title}</h4>
                      <span className="text-[10px] text-zinc-400 font-semibold flex items-center gap-1">
                        {evt.date.toLocaleDateString()} at {evt.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {/* Event description text */}
                    <p className="text-xs text-zinc-600 dark:text-zinc-350 leading-relaxed">
                      {evt.description}
                    </p>

                    {/* Metadata details */}
                    {evt.details && (
                      <div className="text-[11px] text-zinc-450 bg-zinc-50/50 dark:bg-zinc-900/20 p-2 rounded-lg border border-zinc-100 dark:border-zinc-900/50">
                        {evt.details}
                      </div>
                    )}

                    {/* Link action if available */}
                    {evt.link && (
                      <div className="pt-2 text-right">
                        <Link href={evt.link}>
                          <Button variant="ghost" size="sm" className="h-7 text-xs font-bold text-primary hover:text-primary/85 px-2 cursor-pointer">
                            View details
                            <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                          </Button>
                        </Link>
                      </div>
                    )}

                  </div>

                </div>
              );
            })}

          </div>

        </CardContent>
      </Card>

    </div>
  );
}
