import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export const revalidate = 0; // Disable cache to always show latest registrations

export default async function TodayRegistrationsPage() {
  const session = await auth();

  // Protect route to admin roles
  if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
    redirect('/dashboard');
  }

  // Calculate start and end of today local time
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  // Fetch bookings created today
  const bookings = await prisma.booking.findMany({
    where: {
      created_at: {
        gte: startOfToday,
        lte: endOfToday,
      },
    },
    include: {
      patient: true,
      physiotherapist: true,
    },
    orderBy: {
      created_at: 'desc',
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Today's Registrations
        </h1>
        <p className="text-gray-500">
          List of all patients registered today (walk-ins & advance bookings).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Registrations & Bookings ({bookings.length})</CardTitle>
          <CardDescription>
            Admin list of today's incoming patient flow.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Reg ID</TableHead>
                <TableHead>Patient Name</TableHead>
                <TableHead>Phone / Alt</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Preferred Slot / Info</TableHead>
                <TableHead className="max-w-[200px]">Chief Complaint</TableHead>
                <TableHead>Time Registered</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => {
                const isWalkIn = booking.preferred_time_slot === 'Walk-in' || !booking.preferred_time_slot;
                return (
                  <TableRow key={booking.id}>
                    <TableCell className="font-bold text-primary">
                      {booking.patient.reg_number}
                    </TableCell>
                    <TableCell className="font-semibold text-gray-900 dark:text-zinc-150">
                      {booking.patient.name}
                    </TableCell>
                    <TableCell className="text-xs">
                      <div>{booking.patient.phone}</div>
                      {booking.patient.alt_contact && (
                        <div className="text-gray-400">Alt: {booking.patient.alt_contact}</div>
                      )}
                    </TableCell>
                    <TableCell>{booking.patient.age} yrs</TableCell>
                    <TableCell>
                      <Badge variant={isWalkIn ? 'secondary' : 'default'} className="text-xs">
                        {isWalkIn ? 'Walk-in' : 'Booking'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {isWalkIn ? 'Reception Queue' : booking.preferred_time_slot}
                    </TableCell>
                    <TableCell className="text-xs text-gray-500 max-w-[200px] truncate" title={booking.patient.chief_complaint}>
                      {booking.patient.chief_complaint}
                    </TableCell>
                    <TableCell className="text-xs">
                      {new Date(booking.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </TableCell>
                    <TableCell>
                      <Badge variant={booking.status === 'PENDING' ? 'outline' : 'default'} className="capitalize text-xs">
                        {booking.status.toLowerCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/dashboard/booking/${booking.id}`}>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}

              {bookings.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                    No patients registered yet today.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
