import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { FileText, Dumbbell, ArrowRight, UserCheck, Calendar } from 'lucide-react';
import Link from 'next/link';

export const revalidate = 0;

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: { search?: string; date?: string; physioId?: string };
}) {
  const session = await auth();

  const userRole = session?.user?.role?.toLowerCase();
  if (!session?.user || (userRole !== 'reception_admin' && userRole !== 'super_admin' && userRole !== 'physio')) {
    redirect('/dashboard');
  }

  const { search, date, physioId } = await searchParams;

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

  if (physioId) {
    whereClause.physiotherapistId = physioId;
  }

  if (date) {
    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 1);

    whereClause.created_at = {
      gte: startDate,
      lt: endDate,
    };
  }

  // Fetch filtered bookings
  const bookings = await prisma.booking.findMany({
    where: whereClause,
    include: {
      patient: true,
      physiotherapist: true,
      assessment: true,
      package: {
        include: {
          follow_ups: true,
        },
      },
    },
    orderBy: {
      created_at: 'desc',
    },
  });

  // Fetch available physiotherapists for dropdown filter
  const physios = await prisma.physiotherapist.findMany({
    orderBy: { name: 'asc' },
  });

  const hasFilters = !!(search || date || physioId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Patient Registry & Reports
          </h1>
          <p className="text-sm text-gray-500">
            Search clinical summaries, download home exercise prescriptions, and monitor therapist assignments.
          </p>
        </div>
      </div>

      {/* Lookup filter bar */}
      <Card className="border border-zinc-200 dark:border-zinc-800">
        <CardContent className="p-4">
          <form method="GET" action="/dashboard/patients" className="grid grid-cols-1 sm:grid-cols-4 gap-4">

            {/* Name/Phone Search */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-zinc-550 flex items-center gap-1">
                Patient Query
              </label>
              <Input
                name="search"
                placeholder="Name or phone..."
                defaultValue={search || ''}
                className="h-10 text-sm"
              />
            </div>

            {/* Physio Selector */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-zinc-550 flex items-center gap-1">
                Attending Clinician
              </label>
              <select
                name="physioId"
                defaultValue={physioId || ''}
                className="w-full h-10 px-3 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
              >
                <option value="">All Therapists</option>
                {physios.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Registration Date */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-zinc-550 flex items-center gap-1">
                Admission Date
              </label>
              <Input
                name="date"
                type="date"
                defaultValue={date || ''}
                className="h-10 text-sm"
              />
            </div>

            {/* Filter controls */}
            <div className="flex items-end gap-2">
              <Button type="submit" className="h-10 px-4 bg-primary hover:bg-primary/90 text-white font-semibold flex-1 cursor-pointer">
                Apply Filters
              </Button>
              {hasFilters && (
                <Link href="/dashboard/patients">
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
          <CardTitle className="text-lg">Database Patient Lookup Table</CardTitle>
          <CardDescription>Found {bookings.length} active clinical files.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 sm:p-6 sm:pt-0">
          <Table>
            <TableHeader className="bg-zinc-50/50 dark:bg-zinc-900/10">
              <TableRow>
                <TableHead className="font-bold">Reg ID / Patient</TableHead>
                <TableHead className="font-bold">Phone Number</TableHead>
                <TableHead className="font-bold">Physiotherapist</TableHead>
                <TableHead className="font-bold">Package Length</TableHead>
                <TableHead className="font-bold">Day Progress</TableHead>
                <TableHead className="font-bold">Case Status</TableHead>
                <th className="p-4 text-right font-bold">Actions</th>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => {
                const totalDays = booking.package?.total_days || 0;
                const completedDays = booking.package?.follow_ups.filter(f => f.completed_at !== null).length || 0;

                return (
                  <TableRow key={booking.id} className="hover:bg-muted/10">
                    <TableCell>
                      <div>
                        <span className="text-[10px] bg-primary/10 text-primary font-extrabold px-1.5 py-0.5 rounded-md mr-1.5">
                          #{booking.patient.reg_number}
                        </span>
                        <span className="font-semibold text-zinc-900 dark:text-zinc-200">{booking.patient.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{booking.patient.phone}</TableCell>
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
                    <TableCell>
                      <span className="font-semibold capitalize">
                        {booking.package ? (
                          booking.package.type === 'SINGLE' ? 'Single Session' : `${totalDays} Days`
                        ) : (
                          booking.packageType.replace('_', ' ')
                        )}
                      </span>
                    </TableCell>
                    <TableCell>
                      {booking.package ? (
                        <span className="font-medium text-primary">
                          {completedDays} / {totalDays} completed
                        </span>
                      ) : (
                        <span className="text-zinc-400 italic">No package generated</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`capitalize font-semibold ${booking.status === 'COMPLETED'
                          ? 'border-secondary/20 bg-secondary/10 text-secondary'
                          : booking.status === 'IN_PROGRESS'
                            ? 'border-primary/20 bg-primary/10 text-primary'
                            : 'border-zinc-250 bg-zinc-50/20 text-zinc-700'
                        }`}>
                        {booking.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="p-4 text-right">
                      <div className="flex justify-end gap-1.5 flex-wrap">
                        <Link href={`/dashboard/patients/${booking.patient.id}/timeline`}>
                          <Button variant="outline" size="sm" className="h-8 text-xs font-semibold px-2 hover:bg-muted/40 cursor-pointer">
                            Timeline
                          </Button>
                        </Link>
                        <Link href={`/dashboard/booking/${booking.id}`}>
                          <Button variant="outline" size="sm" className="h-8 text-xs font-semibold px-2 hover:bg-primary/10 hover:text-primary hover:border-primary/30 cursor-pointer">
                            Open Case
                            <ArrowRight className="w-3.5 h-3.5 ml-1" />
                          </Button>
                        </Link>
                        {userRole !== 'reception_admin' && booking.assessment && (
                          <>
                            <Link href={`/dashboard/booking/${booking.id}/report`} target="_blank">
                              <Button variant="outline" size="sm" className="h-8 text-xs font-semibold px-2 hover:bg-secondary/10 hover:text-secondary hover:border-secondary/30 cursor-pointer">
                                <FileText className="w-3.5 h-3.5 mr-1" />
                                Full Report
                              </Button>
                            </Link>
                            <Link href={`/dashboard/booking/${booking.id}/exercises`} target="_blank">
                              <Button variant="outline" size="sm" className="h-8 text-xs font-semibold px-2 hover:bg-primary/10 hover:text-primary hover:border-primary/30 cursor-pointer">
                                <Dumbbell className="w-3.5 h-3.5 mr-1" />
                                Exercises
                              </Button>
                            </Link>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}

              {bookings.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-zinc-400 italic">
                    No registry matches found for your filter criteria. Try adjusting queries.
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
