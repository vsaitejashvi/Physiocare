import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ClipboardList, Users, ShieldCheck, HeartPulse, Clock, Filter, Sparkles } from 'lucide-react';
import Link from 'next/link';
import ClinicQrCodePanel from '@/components/dashboard/qr-code';
import { acceptBookingAction } from '@/app/actions/booking';

export const revalidate = 0;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { physioId?: string };
}) {
  const session = await auth();

  if (!session || !session.user) {
    redirect('/login');
  }

  const role = session.user.role;
  const { physioId } = await searchParams;

  // Retrieve active physio list for lookup
  const physios = await prisma.physiotherapist.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });

  // Construct filters
  const whereClause: any = {
    status: 'PENDING',
  };

  if (physioId) {
    whereClause.preferred_physio_id = physioId;
  }

  // Fetch pending patient queue
  const pendingBookings = await prisma.booking.findMany({
    where: whereClause,
    include: {
      patient: true,
      physiotherapist: true,
    },
    orderBy: {
      created_at: 'asc',
    },
  });

  return (
    <div className="space-y-6">
      {/* Top Welcome Title & Filter Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-primary" />
            GCU Clinic Queue
          </h1>
          <p className="text-xs text-zinc-550 dark:text-zinc-400 mt-1">Manage today's incoming patient registrations and care plans.</p>
        </div>
        
        {/* Clinician Profile Filter */}
        <Card className="border border-border bg-card shadow-sm shrink-0 w-full md:w-auto">
          <CardContent className="p-3">
            <form method="GET" action="/dashboard" className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-zinc-400" />
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider whitespace-nowrap">
                {role?.toLowerCase() === 'physio' ? 'Select Profile' : 'Therapist Filter'}
              </span>
              <select
                name="physioId"
                defaultValue={physioId || ''}
                className="h-8 px-2.5 rounded-lg border border-border bg-background text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
              >
                <option value="">{role?.toLowerCase() === 'physio' ? 'Choose Attending Clinician' : 'All Therapists'}</option>
                {physios.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <Button type="submit" size="sm" className="h-8 px-3 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold rounded-lg transition-all active:scale-95 shadow-md">
                Apply
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {role?.toLowerCase() === 'physio' && !physioId && (
        <div className="p-4 rounded-2xl border border-amber-300/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-medium flex items-center gap-2">
          <span>💡</span>
          <p><strong>Attention Required:</strong> Select your physiotherapist profile in the top-right filter to view your accepted patient files.</p>
        </div>
      )}

      {/* Main Grid Layout containing Queue & QR poster */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Left Column: Patient Queue grid list */}
        <div className="lg:col-span-3 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {pendingBookings.map((booking) => {
              const isWalkIn = booking.preferred_time_slot === 'Walk-in' || !booking.preferred_time_slot;
              return (
                <Card 
                  key={booking.id} 
                  className="shadow-md hover:shadow-xl bg-card border border-border hover:border-primary/45 hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300 rounded-3xl overflow-hidden flex flex-col justify-between"
                >
                  <CardHeader className="pb-3 border-b border-border bg-muted/20">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-black px-2 py-0.5 bg-primary/10 text-primary rounded-lg border border-primary/20">
                            REG ID: #{booking.patient.reg_number}
                          </span>
                          <Badge variant={isWalkIn ? 'secondary' : 'default'} className="text-[9px] font-bold bg-muted text-zinc-600 dark:text-zinc-300 hover:bg-muted border-none scale-90 origin-left">
                            {isWalkIn ? 'Walk-in' : 'Booking'}
                          </Badge>
                        </div>
                        <h3 className="font-extrabold text-sm text-foreground pt-1">{booking.patient.name}</h3>
                      </div>
                      <span className="text-[10px] text-zinc-400">
                        {new Date(booking.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-4 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-2 text-xs">
                      <div className="text-[10px] text-zinc-450 uppercase font-bold tracking-wider">Preferred Slot</div>
                      <p className="font-semibold text-primary">
                        {isWalkIn ? 'Arrival Reception Queue' : booking.preferred_time_slot}
                      </p>

                      <div className="text-[10px] text-zinc-450 uppercase font-bold tracking-wider pt-2">Reason / Chief Complaint</div>
                      <p className="text-zinc-500 dark:text-zinc-400 italic bg-muted/30 p-2.5 rounded-xl border border-border">
                        "{booking.patient.chief_complaint}"
                      </p>
                    </div>

                    <form 
                      action={acceptBookingAction.bind(null, booking.id, session.user.id)}
                      className="pt-2"
                    >
                      <Button 
                        type="submit" 
                        className="w-full h-10 text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <HeartPulse className="w-3.5 h-3.5" />
                        Accept Patient
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              );
            })}

            {pendingBookings.length === 0 && (
              <div className="col-span-full py-16 text-center rounded-3xl border border-dashed border-border bg-card flex flex-col items-center justify-center space-y-3">
                <div className="p-3.5 bg-primary/10 text-primary rounded-full border border-primary/20 animate-bounce">
                  <ClipboardList className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-foreground">Queue is clear</p>
                  <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">There are no pending walk-in registrations or bookings currently waiting to be accepted.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: QR Code & Access Info Panel */}
        <div className="space-y-6">
          <ClinicQrCodePanel />
          
          <Card className="border border-border bg-card shadow-md rounded-3xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-primary" />
                Staff Access Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-zinc-550 leading-relaxed">
              <p>Authenticated as <strong className="text-foreground">{session.user.name}</strong> ({role?.replace('_', ' ')}).</p>
              {role?.toLowerCase() === 'physio' ? (
                <p>Select your name from the filter dropdown above to verify and process your active clinical cases.</p>
              ) : (
                <p>Full lookup permissions active. Access reports, check-in registries, or configure pricing schemes from the left navigation links.</p>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
