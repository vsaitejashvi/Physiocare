'use client';

import { useActionState, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { submitRegistration } from '@/app/actions/registration';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle2, User, Phone, Calendar, MapPin, MessageSquare, Clock, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActionState {
  success: boolean;
  message: string;
  errors?: {
    name?: string[];
    phone?: string[];
    age?: string[];
    address?: string[];
    alt_contact?: string[];
    chief_complaint?: string[];
    bookingType?: string[];
    preferred_time_slot?: string[];
  };
  regNumber?: number;
  bookingType?: 'WALK_IN' | 'ADVANCE';
  preferred_time_slot?: string | null;
}

const initialState: ActionState = {
  success: false,
  message: '',
};

export default function RegistrationForm({
  physiotherapists = []
}: {
  physiotherapists?: { id: string; name: string; credentials: string | null }[]
}) {
  const [state, formAction, isPending] = useActionState(submitRegistration, initialState);
  const searchParams = useSearchParams();
  const preselectedPhysioId = searchParams ? (searchParams.get('physioId') || '') : '';
  const [success, setSuccess] = useState(false);
  const [bookingType, setBookingType] = useState<'WALK_IN' | 'ADVANCE'>('WALK_IN');

  useEffect(() => {
    if (state?.success) {
      setSuccess(true);
    }
  }, [state]);

  const handleReset = () => {
    setSuccess(false);
    setBookingType('WALK_IN');
    // Force reload the page to clear action state properly
    window.location.reload();
  };

  if (success && state) {
    const isWalkIn = state.bookingType === 'WALK_IN';

    return (
      <Card className="w-full max-w-lg mx-auto border-emerald-500/20 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-500">
        {/* Glow effect */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <CardContent className="pt-8 pb-8 px-6 flex flex-col items-center text-center space-y-6">
          <div className="p-3 bg-emerald-100 dark:bg-emerald-950/30 rounded-full text-emerald-600 dark:text-emerald-400 animate-bounce">
            <CheckCircle2 className="w-16 h-16" />
          </div>

          <div className="space-y-2">
            <h3 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-zinc-50">
              Registration Confirmed!
            </h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-sm mx-auto">
              Your details have been successfully recorded in the GCU clinic system.
            </p>
          </div>

          <div className="w-full bg-zinc-50 dark:bg-zinc-900/50 rounded-xl p-5 border border-zinc-100 dark:border-zinc-800 space-y-4">
            <div className="flex flex-col items-center">
              <span className="text-xs uppercase tracking-wider text-zinc-400 font-semibold mb-1">
                Patient Registration ID
              </span>
              <span className="text-4xl font-black tracking-tight text-primary">
                {state.regNumber}
              </span>
            </div>

            <div className="h-px bg-zinc-200/55 dark:bg-zinc-800 w-full" />

            <div className="text-sm text-left space-y-3">
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">Visit Mode:</span>{' '}
                  <span className="text-zinc-650 dark:text-zinc-400">
                    {isWalkIn ? 'Walk-in / Arrival Registration' : 'Scheduled Appointment'}
                  </span>
                </div>
              </div>

              {!isWalkIn && state.preferred_time_slot && (
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">Preferred Slot:</span>{' '}
                    <span className="text-zinc-650 dark:text-zinc-400 font-medium">
                      {state.preferred_time_slot}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-primary text-sm leading-relaxed max-w-sm">
            {isWalkIn ? (
              <p>Please wait in the reception lounge. A therapist will call your registration number (<strong>{state.regNumber}</strong>) shortly.</p>
            ) : (
              <p>We've registered your preferred slot. Please check in at the reception 10 minutes prior to your preferred time of <strong>{state.preferred_time_slot}</strong>.</p>
            )}
          </div>

          <Button onClick={handleReset} variant="outline" className="w-full mt-2 h-11 border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/50">
            Register Another Patient
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-3xl mx-auto shadow-2xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-md border-zinc-200/60 dark:border-zinc-800/60 relative overflow-hidden transition-all duration-300 rounded-3xl">
      <CardHeader className="pb-4 border-b border-zinc-150/80 dark:border-zinc-850/80">
        <CardTitle className="text-2xl font-black tracking-tight text-zinc-900 dark:text-zinc-50">Register & Visit Bookings</CardTitle>
        <CardDescription className="text-zinc-500 dark:text-zinc-400 text-xs mt-1">
          Complete the check-in form to join our queue or schedule an appointment.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6">
        {/* Toggle between Walk-in and Booking */}
        <div className="grid grid-cols-2 p-1 mb-6 bg-zinc-150/60 dark:bg-zinc-950/60 rounded-xl h-11">
          <button
            type="button"
            onClick={() => setBookingType('WALK_IN')}
            className={`py-1 px-3 text-xs font-bold rounded-lg transition-all duration-200 ${bookingType === 'WALK_IN'
                ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-md'
                : 'text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
          >
            Walk-in Arrival Queue
          </button>
          <button
            type="button"
            onClick={() => setBookingType('ADVANCE')}
            className={`py-1 px-3 text-xs font-bold rounded-lg transition-all duration-200 ${bookingType === 'ADVANCE'
                ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-md'
                : 'text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
          >
            Book Session In Advance
          </button>
        </div>

        <form action={formAction} className="space-y-6">
          <input type="hidden" name="bookingType" value={bookingType} />

          {/* Grid Row 1: Name and Phone Number */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                <User className="w-3.5 h-3.5" />
                Full Name <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g. John Doe"
                className="h-11 dark:bg-zinc-950/40 rounded-xl"
                required
              />
              {state?.errors?.name && (
                <p className="text-[10px] text-rose-500 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {state.errors.name[0]}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                <Phone className="w-3.5 h-3.5" />
                Phone Number <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="e.g. 9876543210"
                className="h-11 dark:bg-zinc-950/40 rounded-xl"
                required
              />
              {state?.errors?.phone && (
                <p className="text-[10px] text-rose-500 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {state.errors.phone[0]}
                </p>
              )}
            </div>
          </div>

          {/* Grid Row 2: Age, Alt Contact, and Address */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="age" className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                <Calendar className="w-3.5 h-3.5" />
                Age <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="age"
                name="age"
                type="number"
                min="0"
                max="120"
                placeholder="Years"
                className="h-11 dark:bg-zinc-950/40 rounded-xl"
                required
              />
              {state?.errors?.age && (
                <p className="text-[10px] text-rose-500 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {state.errors.age[0]}
                </p>
              )}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="alt_contact" className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                <Phone className="w-3.5 h-3.5" />
                Alternate Phone Number <span className="text-zinc-400 text-[10px]">(Optional)</span>
              </Label>
              <Input
                id="alt_contact"
                name="alt_contact"
                type="tel"
                placeholder="e.g. 9876543211"
                className="h-11 dark:bg-zinc-950/40 rounded-xl"
              />
              {state?.errors?.alt_contact && (
                <p className="text-[10px] text-rose-500 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {state.errors.alt_contact[0]}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <div className="space-y-2">
              <Label htmlFor="address" className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                <MapPin className="w-3.5 h-3.5" />
                Residential Address <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="address"
                name="address"
                placeholder="e.g. Flat 302, Green Avenue, City"
                className="h-11 dark:bg-zinc-950/40 rounded-xl"
                required
              />
              {state?.errors?.address && (
                <p className="text-[10px] text-rose-500 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {state.errors.address[0]}
                </p>
              )}
            </div>
          </div>

          {/* Grid Row 3: Booking specifics & Preferred Therapist */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookingType === 'ADVANCE' && (
              <div className="space-y-2 bg-indigo-50/40 dark:bg-indigo-950/15 p-3 rounded-2xl border border-indigo-100/50 dark:border-indigo-900/35 animate-in slide-in-from-top-2 duration-300">
                <Label htmlFor="preferred_time_slot" className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                  <Clock className="w-3.5 h-3.5" />
                  Preferred Slot <span className="text-rose-500">*</span>
                </Label>
                <Input
                  id="preferred_time_slot"
                  name="preferred_time_slot"
                  placeholder="e.g. Tomorrow 10:30 AM"
                  className="h-10 bg-white dark:bg-zinc-950 border-indigo-200 dark:border-indigo-900/60 focus-visible:ring-indigo-500 rounded-xl text-xs"
                  required={bookingType === 'ADVANCE'}
                />
                {state?.errors?.preferred_time_slot && (
                  <p className="text-[10px] text-rose-500 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {state.errors.preferred_time_slot[0]}
                  </p>
                )}
              </div>
            )}

            <div className={cn("space-y-2", bookingType !== 'ADVANCE' && "col-span-2")}>
              <Label htmlFor="preferred_physio_id" className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                <User className="w-3.5 h-3.5" />
                Attending Physiotherapist <span className="text-zinc-400 text-[10px]">(Optional)</span>
              </Label>
              <select
                id="preferred_physio_id"
                name="preferred_physio_id"
                defaultValue={preselectedPhysioId}
                className="w-full h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-850 font-medium"
              >
                <option value="">Any Available / Clinic Assigns</option>
                {physiotherapists.map((physio) => (
                  <option key={physio.id} value={physio.id}>
                    {physio.name} {physio.credentials ? `(${physio.credentials})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Chief Complaint */}
          <div className="space-y-2">
            <Label htmlFor="chief_complaint" className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              <MessageSquare className="w-3.5 h-3.5" />
              Chief Complaint / Reason for visit <span className="text-rose-500">*</span>
            </Label>
            <Textarea
              id="chief_complaint"
              name="chief_complaint"
              placeholder="Describe what pain or injury you are having and what you need treated..."
              className="min-h-[80px] dark:bg-zinc-950/40 rounded-xl text-xs"
              required
            />
            {state?.errors?.chief_complaint && (
              <p className="text-[10px] text-rose-500 font-medium flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {state.errors.chief_complaint[0]}
              </p>
            )}
          </div>

          {state?.message && !state.success && (
            <div className="flex items-center gap-2 p-3 text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/30 dark:text-rose-450 rounded-xl border border-rose-250">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              {state.message}
            </div>
          )}

          <Button type="submit" className="w-full h-12 text-xs uppercase tracking-wider font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20 active:scale-95 transition-all rounded-xl" disabled={isPending}>
            {isPending ? 'Submitting details...' : bookingType === 'WALK_IN' ? 'Register & Join Queue' : 'Submit Booking Request'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
