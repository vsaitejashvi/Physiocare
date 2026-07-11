import LoginForm from '@/components/auth/login-form';
import { Activity } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center p-4 bg-background text-foreground overflow-hidden transition-colors duration-300">
      
      {/* Decorative background blobs matching theme palette colors */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-3xl animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-secondary/5 blur-3xl animate-pulse" />
      </div>

      <div className="relative z-10 w-full max-w-md space-y-8 animate-in fade-in zoom-in-95 duration-500">
        <div className="text-center space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5 text-primary hover:opacity-90 transition-opacity">
            <div className="p-3 bg-primary/10 text-primary rounded-2xl border border-primary/20 shadow-lg shadow-primary/5">
              <Activity className="w-6 h-6" />
            </div>
          </Link>
          <h2 className="text-3xl font-black tracking-tight text-foreground">
            GCU PhysioCare
          </h2>
          <p className="text-xs text-zinc-550 dark:text-zinc-400 max-w-xs mx-auto font-medium">
            Authorized Clinician & Administration Portal Access
          </p>
        </div>

        <div className="bg-card backdrop-blur-xl p-8 rounded-3xl border border-border shadow-xl">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
