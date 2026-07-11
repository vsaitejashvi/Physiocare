'use client';

import { useActionState, useEffect, useState } from 'react';
import { registerStaff } from '@/app/actions/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, User, Mail, Lock, ShieldAlert, CheckCircle } from 'lucide-react';
import Link from 'next/link';

interface SignupState {
  success: boolean;
  message: string;
}

const initialState: SignupState = {
  success: false,
  message: '',
};

export default function SignupForm() {
  const [state, formAction, isPending] = useActionState(registerStaff, initialState);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (state?.success) {
      setSuccess(true);
    }
  }, [state]);

  if (success && state) {
    return (
      <div className="bg-card text-foreground p-8 rounded-xl shadow-sm border border-border text-center space-y-4">
        <div className="flex justify-center text-secondary">
          <CheckCircle className="w-12 h-12 animate-bounce" />
        </div>
        <h3 className="text-xl font-bold">Staff Account Created!</h3>
        <p className="text-sm text-zinc-555 dark:text-zinc-400">{state.message}</p>
        <Link href="/login" className="block pt-2">
          <Button className="w-full bg-primary hover:bg-primary/90 text-white font-semibold">
            Proceed to Login
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <form action={formAction} className="space-y-4 bg-card text-foreground p-8 rounded-xl shadow-sm border border-border">
        
        {/* Full Name */}
        <div className="space-y-2">
          <Label htmlFor="name" className="flex items-center gap-1.5 font-semibold text-sm">
            <User className="w-4 h-4 text-zinc-450" />
            Full Name
          </Label>
          <Input
            id="name"
            name="name"
            placeholder="e.g. Dr. Rajesh Kumar"
            required
            className="h-10"
          />
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email" className="flex items-center gap-1.5 font-semibold text-sm">
            <Mail className="w-4 h-4 text-zinc-450" />
            Email Address
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="e.g. rajesh@gcuclinic.com"
            required
            className="h-10"
          />
        </div>

        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password" className="flex items-center gap-1.5 font-semibold text-sm">
            <Lock className="w-4 h-4 text-zinc-450" />
            Password
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Create password"
            required
            className="h-10"
          />
        </div>

        {/* Role Gating Selector */}
        <div className="space-y-2">
          <Label htmlFor="role" className="flex items-center gap-1.5 font-semibold text-sm">
            Staff Role
          </Label>
          <select
            id="role"
            name="role"
            required
            className="w-full h-10 px-3 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
          >
            <option value="PHYSIO">Clinical Physiotherapist (PHYSIO)</option>
            <option value="ADMIN">Clinic Operations Manager (ADMIN)</option>
            <option value="SUPER_ADMIN">Clinic Owner / Super User (SUPER_ADMIN)</option>
          </select>
        </div>

        <Button className="w-full bg-primary hover:bg-primary/90 text-white font-semibold mt-2 cursor-pointer" type="submit" disabled={isPending}>
          {isPending ? 'Creating Account...' : 'Create Account'}
        </Button>

        {state?.message && !state.success && (
          <div className="text-xs text-rose-500 bg-rose-50/50 p-2.5 rounded border border-rose-100 flex items-center gap-1">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            {state.message}
          </div>
        )}
      </form>

      <div className="flex justify-between items-center px-2 text-xs">
        <Link 
          href="/" 
          className="text-zinc-555 hover:text-primary transition-colors flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Booking
        </Link>
        <Link 
          href="/login" 
          className="text-primary hover:text-primary/80 font-semibold transition-colors"
        >
          Sign In Instead
        </Link>
      </div>
    </div>
  );
}
