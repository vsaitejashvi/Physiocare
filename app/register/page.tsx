import RegistrationForm from '@/components/registration/registration-form';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { Activity, ArrowLeft, Clock, ShieldCheck, HelpCircle } from 'lucide-react';
import Link from 'next/link';

export const revalidate = 0;

export default async function RegisterPage() {
  const session = await auth();

  const physios = await prisma.physiotherapist.findMany({
    where: { isActive: true },
    select: { id: true, name: true, credentials: true },
    orderBy: { name: 'asc' },
  });

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 flex flex-col relative overflow-hidden">

      {/* Premium glowing background blobs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] rounded-full bg-indigo-200/20 dark:bg-indigo-900/10 blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-200/15 dark:bg-emerald-900/10 blur-3xl" />
      </div>

      {/* Top Navbar */}
      <header className="relative z-10 w-full p-5 flex justify-between items-center max-w-7xl mx-auto">
        <Link href="/" className="flex items-center gap-2.5 text-indigo-700 dark:text-indigo-400 hover:opacity-90 transition-opacity">
          <div className="p-2.5 bg-indigo-650 dark:bg-indigo-950 text-white rounded-xl shadow-md flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-sm font-extrabold tracking-tight leading-none text-zinc-900 dark:text-white">GCU PhysioCare</h1>
            <span className="text-[9px] text-zinc-450 dark:text-zinc-550 uppercase tracking-widest font-extrabold mt-0.5">Rehab Center</span>
          </div>
        </Link>
        <Link href="/" className="text-xs font-bold text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-300 flex items-center gap-1.5 transition-colors uppercase tracking-wider">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>
      </header>

      {/* Main container */}
      <div className="flex-1 relative z-10 max-w-4xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-12 flex flex-col justify-center">

        {/* Broad Top Card: Registration Form */}
        <div className="w-full">
          <RegistrationForm physiotherapists={physios} />
        </div>

        {/* Bottom Section: Patient Registry & Visit Booking Info */}
        <div className="space-y-6 pt-4 border-t border-zinc-200/60 dark:border-zinc-800/60">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
              Patient Registry & Visit Guidelines
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-450 leading-relaxed">
              Find key information about operating schedules, arrival procedures, and session cancellations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Guide Card 1 */}
            <div className="p-4 rounded-2xl border border-zinc-150 bg-white/40 dark:bg-zinc-900/30 backdrop-blur-sm space-y-2">
              <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                Clinic Operating Hours
              </h4>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Monday to Saturday: 8:00 AM – 8:00 PM <br />
                Sunday: Emergency sessions (9:00 AM – 1:00 PM).
              </p>
            </div>

            {/* Guide Card 2 */}
            <div className="p-4 rounded-2xl border border-zinc-150 bg-white/40 dark:bg-zinc-900/30 backdrop-blur-sm space-y-2">
              <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                Check-in Desk Procedure
              </h4>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Verify your registration ID with the receptionist. We recommend arriving 10 minutes prior to your slot.
              </p>
            </div>

            {/* Guide Card 3 */}
            <div className="p-4 rounded-2xl border border-zinc-150 bg-white/40 dark:bg-zinc-900/30 backdrop-blur-sm space-y-2">
              <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-600" />
                Need Support?
              </h4>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                To reschedule or cancel your time slot, please call our front desk helpline at +91 98765 43210.
              </p>
            </div>

          </div>
        </div>

      </div>

      <footer className="w-full text-center py-6 text-[10px] text-zinc-400 mt-auto border-t border-zinc-150 dark:border-zinc-850">
        © {new Date().getFullYear()} GCU PhysioCare. All Rights Reserved. Sector 15 Precinct.
      </footer>
    </main>
  );
}
