import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar, User, Clock, ArrowRight, UserCheck, ShieldAlert, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { checkInBooking } from '@/app/actions/booking';

export const revalidate = 0;

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: { search?: string; status?: string };
}) {
  const session = await auth();

  if (!session || !session.user) {
    redirect('/login');
  }

  const userRole = session.user.role?.toLowerCase();

  // Gating check: Receptionists (reception_admin) and Super Admins can access appointments
  if (userRole !== 'reception_admin' && userRole !== 'super_admin' && userRole !== 'physio') {
    redirect('/dashboard');
  }

  const { search, status } = await searchParams;

  // Build the Prisma filters dynamically
  const whereClause: any = {};

  if (search) {
    whereClause.patient = {
      OR: [
        { name: { contains: search } },
        { phone: { contains: search } },
      ],
    };
  }

  if (status && status !== 'ALL') {
    whereClause.status = status;
  }

  // Fetch bookings
  const bookings = await prisma.booking.findMany({
    where: whereClause,
    include: {
      patient: true,
      physiotherapist: true,
    },
    orderBy: {
      created_at: 'desc',
    },
  });

  const getStatusBadge = (statusStr: string) => {
    const s = statusStr.toUpperCase();
    switch (s) {
      case 'PENDING':
        return <Badge variant="outline" className="border-amber-250 bg-amber-50/20 text-amber-700">Pending</Badge>;
      case 'ACCEPTED':
        return <Badge variant="outline" className="border-sky-250 bg-sky-50/20 text-sky-700">Accepted</Badge>;
      case 'IN_PROGRESS':
        return <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">In Progress</Badge>;
      case 'COMPLETED':
        return <Badge variant="outline" className="border-emerald-250 bg-emerald-50/20 text-emerald-700">Completed</Badge>;
      case 'CANCELLED':
        return <Badge variant="outline" className="border-rose-250 bg-rose-50/20 text-rose-700">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{statusStr}</Badge>;
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Clinic Appointments Registry
        </h1>
        <p className="text-sm text-gray-500">
          Monitor all scheduled visits, accept registrations, check-in patients, and coordinate physiotherapist assignments.
        </p>
      </div>

      {/* Lookup filter bar */}
      <Card className="border border-zinc-200 dark:border-zinc-800">
        <CardContent className="p-4">
          <form method="GET" action="/dashboard/appointments" className="grid grid-cols-1 sm:grid-cols-3 gap-4">

            {/* Search Input */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-zinc-550 flex items-center gap-1">
                Patient Query
              </label>
              <Input
                name="search"
                placeholder="Name or phone number..."
                defaultValue={search || ''}
                className="h-10 text-sm bg-white dark:bg-zinc-950"
              />
            </div>

            {/* Status Select */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-zinc-550 flex items-center gap-1">
                Filter by Status
              </label>
              <select
                name="status"
                defaultValue={status || 'ALL'}
                className="w-full h-10 px-3 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            {/* Form actions */}
            <div className="flex items-end gap-2">
              <Button type="submit" className="h-10 px-4 bg-primary hover:bg-primary/90 text-white font-semibold flex-1 cursor-pointer">
                Apply Filters
              </Button>
              {(search || status) && (
                <Link href="/dashboard/appointments">
                  <Button type="button" variant="outline" className="h-10 px-3 text-zinc-650">
                    Reset
                  </Button>
                </Link>
              )}
            </div>

          </form>
        </CardContent>
      </Card>

      {/* Lookup Table results */}
      <Card className="border border-zinc-200 dark:border-zinc-800">
        <CardHeader>
          <CardTitle className="text-lg">Database Bookings Directory</CardTitle>
          <CardDescription>Found {bookings.length} total registrations in the system.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 sm:p-6 sm:pt-0">

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-zinc-50/50 dark:bg-zinc-900/10">
                <TableRow>
                  <TableHead className="font-bold">Patient Details</TableHead>
                  <TableHead className="font-bold">Phone</TableHead>
                  <TableHead className="font-bold">Preferred Slot</TableHead>
                  <TableHead className="font-bold">Assigned Therapist</TableHead>
                  <TableHead className="font-bold">Status</TableHead>
                  <TableHead className="font-bold">Check-In</TableHead>
                  <th className="p-4 text-right font-bold">Actions</th>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => {
                  const isWalkIn = booking.preferred_time_slot === 'Walk-in' || !booking.preferred_time_slot;

                  return (
                    <TableRow key={booking.id} className="hover:bg-muted/10 text-xs">
                      <TableCell>
                        <div className="font-semibold text-zinc-900 dark:text-zinc-200">
                          <span className="text-[10px] bg-primary/10 text-primary font-extrabold px-1.5 py-0.5 rounded-md mr-1.5">
                            #{booking.patient.reg_number}
                          </span>
                          {booking.patient.name}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{booking.patient.phone}</TableCell>
                      <TableCell className="font-semibold">
                        {isWalkIn ? 'Walk-in arrival' : booking.preferred_time_slot}
                      </TableCell>
                      <TableCell>
                        {booking.physiotherapist ? (
                          <span className="flex items-center gap-1 text-zinc-700 dark:text-zinc-350">
                            <UserCheck className="w-3.5 h-3.5 text-primary" />
                            {booking.physiotherapist.name}
                          </span>
                        ) : (
                          <span className="text-zinc-400 italic">Unassigned</span>
                        )}
                      </TableCell>
                      <TableCell>{getStatusBadge(booking.status)}</TableCell>
                      <TableCell>
                        {booking.checked_in_at ? (
                          <span className="text-emerald-600 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {new Date(booking.checked_in_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        ) : (
                          <>
                            {booking.status === 'ACCEPTED' ? (
                              <form action={async () => {
                                'use server';
                                await checkInBooking(booking.id);
                              }}>
                                <Button type="submit" size="xs" variant="outline" className="h-7 text-[10px] font-bold border-amber-300 text-amber-700 hover:bg-amber-50 cursor-pointer">
                                  Check In
                                </Button>
                              </form>
                            ) : (
                              <span className="text-zinc-400 italic">N/A</span>
                            )}
                          </>
                        )}
                      </TableCell>
                      <TableCell className="p-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Link href={`/dashboard/booking/${booking.id}`}>
                            <Button variant="outline" size="sm" className="h-8 text-xs font-semibold px-2 hover:bg-primary/10 hover:text-primary hover:border-primary/30 cursor-pointer">
                              Open File
                              <ArrowRight className="w-3.5 h-3.5 ml-1" />
                            </Button>
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {bookings.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-zinc-450 italic">
                      No appointments found in the system registry.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

        </CardContent>
      </Card>

    </div>
  );
}
