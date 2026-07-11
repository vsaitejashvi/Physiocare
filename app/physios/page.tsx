import prisma from '@/lib/prisma';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Activity, ArrowLeft, Heart, Sparkles, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export const revalidate = 0;

export default async function PhysioDirectoryPage() {
  const physios = await prisma.physiotherapist.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });

  return (
    <main className="min-h-screen bg-gradient-to-b from-emerald-50/40 via-white to-zinc-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 flex flex-col">
      
      {/* Decorative background vectors */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[35%] h-[35%] rounded-full bg-emerald-400/10 dark:bg-emerald-950/20 blur-3xl" />
        <div className="absolute bottom-[20%] right-[-10%] w-[45%] h-[45%] rounded-full bg-teal-400/10 dark:bg-teal-950/20 blur-3xl" />
      </div>

      <header className="relative z-10 w-full p-6 flex justify-between items-center max-w-6xl mx-auto border-b border-zinc-150 dark:border-zinc-800">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
          <Link href="/" className="flex items-center gap-2">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-950/50 rounded-lg">
              <Activity className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              GCU PhysioCare
            </h1>
          </Link>
        </div>
        <Link 
          href="/" 
          className="text-sm font-semibold text-zinc-650 hover:text-zinc-900 dark:text-gray-400 dark:hover:text-gray-150 transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Registration Page
        </Link>
      </header>

      <div className="flex-1 relative z-10 max-w-6xl w-full mx-auto p-4 md:p-8 space-y-8">
        
        {/* Page Intro Title */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="secondary" className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-bold border border-emerald-100 hover:bg-emerald-50/80">
            Clinical Specialist Directory
          </Badge>
          <h2 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Meet Our Attending <span className="text-emerald-750 dark:text-emerald-400">Physiotherapists</span>
          </h2>
          <p className="text-sm text-zinc-500 leading-relaxed">
            Our team of 13 certified clinical practitioners specializes in sports rehabilitation, neurology conditioning, manual therapies, and cardiopulmonary exercises.
          </p>
        </div>

        {/* Directory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {physios.map((physio) => (
            <Card 
              key={physio.id} 
              className="border border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-sm hover:shadow-xl transition-all duration-300 flex flex-col group overflow-hidden"
            >
              <CardContent className="p-6 flex-1 flex flex-col space-y-4">
                
                {/* Visual Avatar / Card Header */}
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-emerald-500/20 group-hover:border-emerald-500/40 transition-colors">
                    <img 
                      src={physio.photo_url || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=150&h=150&q=80'} 
                      alt={physio.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-lg group-hover:text-emerald-750 dark:group-hover:text-emerald-400 transition-colors">
                      {physio.name}
                    </h3>
                    <p className="text-xs text-zinc-450 dark:text-zinc-500 leading-tight">
                      {physio.credentials || 'B.P.T, Clinical Physiotherapist'}
                    </p>
                    <div className="flex items-center gap-1 mt-1 text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                      <CheckCircle className="w-3 h-3 text-emerald-500" />
                      Active Clinic Hours
                    </div>
                  </div>
                </div>

                {/* Professional Bio */}
                <p className="text-xs text-zinc-650 dark:text-zinc-400 leading-relaxed flex-1 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
                  {physio.specialty_bio || 'Attending physiotherapist specializing in advanced muscle release, post-injury mobilization, and personalized treatment regimens.'}
                </p>

                {/* Book Link */}
                <Link href={`/?physioId=${physio.id}`} className="block pt-3">
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-9 flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/5 group-hover:shadow-emerald-500/10">
                    <Heart className="w-3.5 h-3.5 fill-current" />
                    Request Consultation
                  </Button>
                </Link>

              </CardContent>
            </Card>
          ))}
        </div>

      </div>

      {/* Footer */}
      <footer className="w-full text-center py-8 text-[11px] text-zinc-450 mt-12 border-t border-zinc-150 dark:border-zinc-800">
        © {new Date().getFullYear()} GCU PhysioCare. All Rights Reserved. Sector 15 Metro Station Precinct.
      </footer>
    </main>
  );
}
