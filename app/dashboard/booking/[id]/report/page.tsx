import prisma from '@/lib/prisma';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/auth';
import BodyChart from '@/components/dashboard/body-chart';
import PrintButton from '@/components/dashboard/print-button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, FileText, ArrowLeft, User } from 'lucide-react';
import Link from 'next/link';

export const revalidate = 0;

export default async function ClinicalReportPage({ params }: { params: { id: string } }) {
  const { id } = await params;
  const session = await auth();

  if (!session || !session.user) {
    redirect('/login');
  }

  const userRole = session.user.role?.toLowerCase();
  // reception_admin is restricted from reading assessments/clinical content!
  if (userRole !== 'physio' && userRole !== 'super_admin') {
    return (
      <div className="max-w-md mx-auto mt-12 p-8 border border-rose-200 bg-rose-50/20 text-center rounded-xl">
        <h2 className="text-xl font-bold text-rose-700 mb-2">Access Denied</h2>
        <p className="text-sm text-rose-600 mb-4">You do not have clinical permissions to access this patient's medical report.</p>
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
      assessment: {
        include: {
          body_chart_markers: true,
        }
      },
      package: {
        include: {
          follow_ups: true,
        }
      }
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
      report_type: 'full_report',
      downloaded_by: profileId
    }
  }).catch(e => console.error("Failed to log report download:", e));

  const assessment = booking.assessment;
  const patient = booking.patient;
  
  // Format body chart markers for the BodyChart component
  const markers = assessment.body_chart_markers.map(m => ({
    id: m.id,
    x: m.x,
    y: m.y,
    view: m.view as 'front' | 'back',
    note: m.note || ''
  }));

  // Parse special tests JSON
  let specialTestsList: { test: string; result: string }[] = [];
  if (assessment.special_tests) {
    try {
      specialTestsList = JSON.parse(assessment.special_tests);
    } catch (e) {
      console.error("Failed to parse special tests", e);
    }
  }

  // Format completed follow-ups list
  const followUps = booking.package?.follow_ups || [];
  const sortedFollowUps = [...followUps].sort((a, b) => a.day_number - b.day_number);

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4 md:p-8 print:p-0 print:max-w-full">
      
      {/* Print Control Panel */}
      <div className="flex justify-between items-center border-b border-zinc-200 dark:border-zinc-800 pb-5 print:hidden">
        <div className="flex items-center gap-2">
          <Link href={`/dashboard/booking/${booking.id}`}>
            <Button variant="outline" size="sm" className="h-9">
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Case File
            </Button>
          </Link>
          <Badge variant="outline" className="text-zinc-550">
            Clinical Summary Report
          </Badge>
        </div>
        <PrintButton />
      </div>

      {/* Main Report Document Container */}
      <Card className="border shadow-lg p-8 md:p-12 bg-white text-zinc-900 border-zinc-200 dark:bg-white dark:text-zinc-900 dark:border-zinc-250 print:border-none print:shadow-none print:p-0">
        <CardContent className="p-0 space-y-8">
          
          {/* A. Letterhead Top Header */}
          <div className="text-center border-b-2 border-zinc-900 pb-6">
            <h1 className="text-2xl font-black tracking-wider text-zinc-900 uppercase">
              Physiocare Rehabilitation Clinic
            </h1>
            <p className="text-xs text-zinc-550 uppercase tracking-widest mt-1">
              Advanced Physical Therapy & Neuro-Rehabilitation Centre
            </p>
            <div className="grid grid-cols-3 gap-2 mt-4 text-[10px] text-zinc-650 max-w-lg mx-auto border-t border-zinc-150 pt-2 border-dotted">
              <div>Phone: +91 98765 43210</div>
              <div>Email: clinical@physiocare.com</div>
              <div>Address: Sector 15, GCU Metro</div>
            </div>
          </div>

          <div className="text-center">
            <h2 className="text-lg font-bold uppercase tracking-wider text-zinc-850 underline underline-offset-4">
              Patient Clinical Assessment Report
            </h2>
          </div>

          {/* B. Patient Demographics Metadata */}
          <div className="grid grid-cols-2 border border-zinc-850 rounded-lg overflow-hidden text-xs divide-x divide-zinc-850">
            <div className="divide-y divide-zinc-850">
              <div className="grid grid-cols-3 p-2 bg-zinc-50/50">
                <span className="font-semibold text-zinc-500">Reg Number</span>
                <span className="col-span-2 font-bold text-primary">{patient.reg_number}</span>
              </div>
              <div className="grid grid-cols-3 p-2">
                <span className="font-semibold text-zinc-500">Full Name</span>
                <span className="col-span-2 font-medium">{patient.name}</span>
              </div>
              <div className="grid grid-cols-3 p-2 bg-zinc-50/50">
                <span className="font-semibold text-zinc-500">Age</span>
                <span className="col-span-2 font-medium">{patient.age} years</span>
              </div>
              <div className="grid grid-cols-3 p-2">
                <span className="font-semibold text-zinc-500">Phone No</span>
                <span className="col-span-2 font-medium">{patient.phone}</span>
              </div>
            </div>
            <div className="divide-y divide-zinc-850">
              <div className="grid grid-cols-3 p-2 bg-zinc-50/50">
                <span className="font-semibold text-zinc-500">Attending Physio</span>
                <span className="col-span-2 font-semibold text-zinc-700">{booking.physiotherapist?.name || 'Unassigned'}</span>
              </div>
              <div className="grid grid-cols-3 p-2">
                <span className="font-semibold text-zinc-500">Visit Status</span>
                <span className="col-span-2 font-semibold uppercase">{booking.status}</span>
              </div>
              <div className="grid grid-cols-3 p-2 bg-zinc-50/50">
                <span className="font-semibold text-zinc-500">Date Generated</span>
                <span className="col-span-2 font-medium">{new Date().toLocaleDateString()}</span>
              </div>
              <div className="grid grid-cols-3 p-2">
                <span className="font-semibold text-zinc-500">Address</span>
                <span className="col-span-2 font-medium break-all">{patient.address}</span>
              </div>
            </div>
          </div>

          {/* C. Primary Assessment Findings */}
          <div className="space-y-5 border-t border-zinc-200 pt-6">
            <h3 className="text-xs uppercase font-bold text-primary tracking-wider">
              1. INITIAL CLINICAL FINDINGS
            </h3>

            {/* Chief Complaint */}
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-zinc-800 uppercase">Chief Complaint</h4>
              <p className="text-xs text-zinc-700 italic border-l-2 border-primary pl-2 bg-zinc-50/50 p-2 rounded">
                "{assessment.chief_complaint}"
              </p>
            </div>

            {/* Subjective Notes */}
            {assessment.subjective_assessment && (
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-zinc-800 uppercase">Subjective History</h4>
                <p className="text-xs text-zinc-700 whitespace-pre-line leading-relaxed pl-1">{assessment.subjective_assessment}</p>
              </div>
            )}

            {/* Investigations */}
            {assessment.investigations_findings && (
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-zinc-800 uppercase">Investigations & External Findings</h4>
                <p className="text-xs text-zinc-700 whitespace-pre-line leading-relaxed pl-1">{assessment.investigations_findings}</p>
              </div>
            )}

            {/* Diagnosis */}
            {assessment.diagnosis && (
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-zinc-800 uppercase">Clinical Diagnosis</h4>
                <p className="text-xs text-primary font-bold border-l-2 border-secondary pl-2 bg-secondary/10 p-2 rounded whitespace-pre-line leading-relaxed">{assessment.diagnosis}</p>
              </div>
            )}
          </div>

          {/* D. Special Tests & Body pain map */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-zinc-200 pt-6 break-inside-avoid">
            
            {/* Special Tests Table */}
            <div className="space-y-3">
              <h3 className="text-xs uppercase font-bold text-primary tracking-wider">
                2. CLINICAL SPECIAL TESTS
              </h3>
              {specialTestsList.length > 0 ? (
                <div className="border border-zinc-300 rounded-lg overflow-hidden text-xs">
                  <table className="w-full text-left divide-y divide-zinc-250">
                    <thead className="bg-zinc-50">
                      <tr>
                        <th className="p-2 font-bold text-zinc-800">Test Name</th>
                        <th className="p-2 font-bold text-zinc-800">Result / Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {specialTestsList.map((st, index) => (
                        <tr key={index}>
                          <td className="p-2 font-medium">{st.test}</td>
                          <td className="p-2 text-zinc-700 italic">{st.result}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-zinc-450 italic">No specific special tests recorded.</p>
              )}
            </div>

            {/* Visual Chart */}
            <div className="space-y-3 print:scale-[0.8] print:origin-top-left">
              <h3 className="text-xs uppercase font-bold text-primary tracking-wider">
                3. VISUAL PAIN MAP
              </h3>
              <div className="border border-zinc-200 rounded-lg p-2 bg-zinc-50/30 flex items-center justify-center">
                <div className="pointer-events-none scale-75 origin-center">
                  <BodyChart markers={markers} isReadOnly={true} onChange={() => {}} />
                </div>
              </div>
            </div>

          </div>

          {/* E. Problem lists and treatment plan */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-zinc-200 pt-6 break-inside-avoid">
            
            {/* Goals List */}
            <div className="space-y-3">
              <h3 className="text-xs uppercase font-bold text-primary tracking-wider">
                4. REHABILITATION GOALS
              </h3>
              <div className="space-y-2.5 text-xs text-zinc-700">
                {assessment.short_term_goals && (
                  <div className="bg-zinc-50/50 p-2.5 rounded border border-zinc-200/50">
                    <p className="font-bold text-zinc-800 uppercase text-[10px]">Short-Term Goals</p>
                    <p className="mt-0.5 whitespace-pre-line leading-relaxed">{assessment.short_term_goals}</p>
                  </div>
                )}
                {assessment.long_term_goals && (
                  <div className="bg-zinc-50/50 p-2.5 rounded border border-zinc-200/50">
                    <p className="font-bold text-zinc-800 uppercase text-[10px]">Long-Term Goals</p>
                    <p className="mt-0.5 whitespace-pre-line leading-relaxed">{assessment.long_term_goals}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Treatment Management Plan */}
            <div className="space-y-3">
              <h3 className="text-xs uppercase font-bold text-primary tracking-wider">
                5. MANAGEMENT PLAN
              </h3>
              {assessment.management_plan ? (
                <p className="text-xs text-zinc-700 whitespace-pre-line leading-relaxed">{assessment.management_plan}</p>
              ) : (
                <p className="text-xs text-zinc-450 italic">No management plan specified.</p>
              )}
            </div>

          </div>

          {/* F. Home Exercise Program */}
          {assessment.home_exercises && (
            <div className="border-t border-zinc-200 pt-6 break-inside-avoid space-y-3">
              <h3 className="text-xs uppercase font-bold text-primary tracking-wider">
                6. HOME EXERCISE PROGRAM (HEP)
              </h3>
              <div className="bg-zinc-50/50 p-4 rounded-xl border border-zinc-150 text-xs text-zinc-700 whitespace-pre-line leading-relaxed">
                {assessment.home_exercises}
              </div>
            </div>
          )}

          {/* G. Chronological follow-up records */}
          {sortedFollowUps.length > 0 && (
            <div className="border-t border-zinc-200 pt-6 break-inside-avoid space-y-3">
              <h3 className="text-xs uppercase font-bold text-primary tracking-wider">
                7. COMPLETED FOLLOW-UP LOGS
              </h3>
              <div className="space-y-4">
                {sortedFollowUps.map((fu) => (
                  <div key={fu.id} className="border border-zinc-200 rounded-xl p-4 space-y-2 bg-zinc-50/10 text-xs">
                    <div className="flex justify-between items-center border-b pb-1.5 border-dashed border-zinc-200">
                      <span className="font-bold text-zinc-800">Day {fu.day_number} Treatment</span>
                      <span className="text-[10px] text-zinc-450">
                        {fu.completed_at ? new Date(fu.completed_at).toLocaleDateString() : 'Pending'}
                      </span>
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-400 uppercase font-semibold">Treatment Notes</p>
                      <p className="text-zinc-650 italic mt-0.5">
                        {fu.notes || 'No treatment session notes logged.'}
                      </p>
                    </div>
                    {fu.session_start && fu.session_end && (
                      <div className="text-[10px] text-zinc-400 pt-1">
                        Session Duration: {Math.max(1, Math.round((new Date(fu.session_end).getTime() - new Date(fu.session_start).getTime()) / 60000))} minutes
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </CardContent>
      </Card>
    </div>
  );
}
