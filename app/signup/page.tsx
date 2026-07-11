import SignupForm from '@/components/auth/signup-form';

export default function SignupPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-gray-50 dark:bg-zinc-950">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
            GCU PhysioCare
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Create a staff account to access the clinic EMR dashboard
          </p>
        </div>
        <SignupForm />
      </div>
    </main>
  );
}
