import prisma from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock } from 'lucide-react';
import AcceptBookingForm from '@/components/dashboard/accept-booking-form';
import AssessmentForm from '@/components/dashboard/assessment-form';
import PackagePaymentForm from '@/components/dashboard/package-payment-form';
import FollowUpManager from '@/components/dashboard/follow-up-manager';
import { checkInBooking, rescheduleBooking } from '@/app/actions/booking';
import { auth } from '@/auth';
import Link from 'next/link';

export const revalidate = 0;

export default async function BookingDetailPage({ params }: { params: { id: string } }) {
  const { id } = await params;
  const session = await auth();
  const userRole = session?.user?.role;
  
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
      },
      sessions: {
        orderBy: { sessionNumber: 'asc' },
      },
    },
  });

  if (!booking) {
    notFound();
  }

  // Fetch available physios for the accept form
  const physios = await prisma.physiotherapist.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Booking Details
        </h1>
        <div className="flex items-center gap-2">
          <Link href={`/dashboard/patients/${booking.patient.id}/timeline`}>
            <Button variant="outline" size="sm" className="font-semibold text-xs flex items-center gap-1 hover:bg-zinc-50 dark:hover:bg-zinc-900">
              View History Timeline
            </Button>
          </Link>
          <Badge variant="outline" className="text-sm px-3 py-1">
            {booking.status}
          </Badge>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Patient Information</CardTitle>
          <CardDescription>Details submitted during registration.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Patient ID / Reg No</p>
            <p className="font-semibold text-primary">{booking.patient.reg_number}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Name</p>
            <p className="font-medium">{booking.patient.name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Phone</p>
            <p className="font-medium">{booking.patient.phone}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Age</p>
            <p className="font-medium">{booking.patient.age} years</p>
          </div>
          {booking.patient.alt_contact && (
            <div>
              <p className="text-sm text-gray-500">Alternate Contact</p>
              <p className="font-medium">{booking.patient.alt_contact}</p>
            </div>
          )}
          <div>
            <p className="text-sm text-gray-500">Preferred Time Slot</p>
            <div className="flex flex-col gap-1">
              <p className="font-medium">{booking.preferred_time_slot || 'Walk-in'}</p>
              {!booking.assessment?.physio_checked_in_at && userRole === 'PHYSIO' && (
                <form action={async (formData: FormData) => {
                  'use server';
                  const newSlot = formData.get('reschedule_time') as string;
                  if (newSlot && newSlot.trim()) {
                    await rescheduleBooking(booking.id, newSlot);
                  }
                }} className="flex items-center gap-1.5 mt-1.5">
                  <Input 
                    name="reschedule_time" 
                    placeholder="Shift time slot..." 
                    defaultValue={booking.preferred_time_slot || ''}
                    className="h-8 text-xs max-w-[160px] bg-white dark:bg-zinc-950" 
                  />
                  <Button type="submit" size="sm" variant="outline" className="h-8 text-xs font-semibold px-2">
                    Reschedule
                  </Button>
                </form>
              )}
            </div>
          </div>
          <div className="col-span-2">
            <p className="text-sm text-gray-500">Residential Address</p>
            <p className="font-medium">{booking.patient.address}</p>
          </div>
          <div className="col-span-2 bg-zinc-50 dark:bg-zinc-900/50 p-3 rounded-lg border border-zinc-100 dark:border-zinc-800">
            <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold mb-1">Registration Chief Complaint</p>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 italic">"{booking.patient.chief_complaint}"</p>
          </div>
        </CardContent>
      </Card>

      {booking.status === 'PENDING' && (
        <AcceptBookingForm bookingId={booking.id} physios={physios} />
      )}

      {booking.status !== 'PENDING' && !booking.assessment?.physio_checked_in_at && (
        <Card className="border-amber-255 bg-amber-50/50 dark:bg-amber-950/10 dark:border-amber-900/50 p-6 shadow-md rounded-xl border">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center md:text-left">
              <h3 className="text-lg font-bold text-amber-800 dark:text-amber-400 flex items-center justify-center md:justify-start gap-2">
                <Lock className="w-5 h-5 shrink-0 text-amber-600 dark:text-amber-500" />
                Clinical File Locked (Check-In Required)
              </h3>
              <p className="text-sm text-amber-700 dark:text-amber-500">
                The assessment form remains locked until the patient physically arrives at the clinic. Click check-in to unlock.
              </p>
            </div>
            <form action={async () => {
              'use server';
              await checkInBooking(booking.id);
            }} className="w-full md:w-auto shrink-0">
              <Button type="submit" size="lg" className="w-full md:w-auto bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-md">
                Patient Has Arrived (Check In)
              </Button>
            </form>
          </div>
        </Card>
      )}

      {(booking.status === 'ACCEPTED' || booking.status === 'IN_PROGRESS' || booking.status === 'COMPLETED') && (
        <div className="space-y-6">
          {userRole !== 'reception_admin' && (
            <AssessmentForm 
              bookingId={booking.id} 
              existingAssessment={booking.assessment} 
              registeredChiefComplaint={booking.patient.chief_complaint}
              isReadOnly={
                !booking.assessment?.physio_checked_in_at || 
                userRole === 'super_admin' || 
                booking.status === 'COMPLETED'
              }
            />
          )}
          
          {(booking.assessment?.physio_checked_in_at || userRole === 'reception_admin') && (
            <>
              {booking.status === 'IN_PROGRESS' && !booking.package && (
                <PackagePaymentForm bookingId={booking.id} />
              )}

              {booking.package && (
                <>
                  {userRole !== 'reception_admin' ? (
                    <FollowUpManager
                      packageId={booking.package.id}
                      totalDays={booking.package.total_days}
                      followUps={booking.package.follow_ups}
                      isReadOnly={
                        userRole === 'super_admin' || 
                        booking.status === 'COMPLETED'
                      }
                    />
                  ) : (
                    <Card className="border border-zinc-200 dark:border-zinc-800 p-6 rounded-xl">
                      <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Patient Follow-up Package Log</h3>
                      <p className="text-xs text-zinc-500 mt-1">
                        Active package generated. Progress: {booking.package.follow_ups.filter(f => f.completed_at !== null).length} / {booking.package.total_days} sessions complete.
                      </p>
                    </Card>
                  )}
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
