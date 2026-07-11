'use client';

import { useActionState } from 'react';
import { authenticate } from '@/app/actions/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function LoginForm() {
  const [errorMessage, dispatch, isPending] = useActionState(
    authenticate,
    undefined,
  );

  return (
    <div className="space-y-4">
      <form action={dispatch} className="space-y-6">
        <div className="space-y-4 text-left">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-zinc-650 dark:text-zinc-300 font-bold text-xs uppercase tracking-wider">
              Email Address
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="e.g. admin@gcuclinic.com"
              className="h-11 bg-background border-border text-foreground placeholder:text-zinc-400 focus-visible:ring-primary rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-zinc-650 dark:text-zinc-300 font-bold text-xs uppercase tracking-wider">
              Password
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className="h-11 bg-background border-border text-foreground placeholder:text-zinc-400 focus-visible:ring-primary rounded-xl"
            />
          </div>
        </div>

        <Button className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl transition-all shadow-lg shadow-primary/20 active:scale-95" type="submit" disabled={isPending}>
          {isPending ? 'Authenticating...' : 'Sign In'}
        </Button>

        {errorMessage && (
          <div className="text-xs text-rose-500 font-bold text-center bg-rose-500/10 border border-rose-500/30 p-2.5 rounded-xl">
            {errorMessage}
          </div>
        )}
      </form>

      <div className="flex flex-col sm:flex-row justify-between items-center gap-2 pt-2 text-xs font-semibold">
        <Link 
          href="/" 
          className="text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Homepage
        </Link>
        <Link 
          href="/signup" 
          className="text-primary hover:opacity-90 transition-colors"
        >
          Create Staff Account
        </Link>
      </div>
    </div>
  );
}
