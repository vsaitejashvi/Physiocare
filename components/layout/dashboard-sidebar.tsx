'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Users, Calendar, Settings, Activity, ClipboardList, LogOut, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { signOut } from 'next-auth/react';
import { ThemeToggle } from '@/components/theme-toggle';

export function DashboardSidebar({ user }: { user: any }) {
  const pathname = usePathname();

  const links = [
    { href: '/dashboard', label: 'Physio Queue', icon: ClipboardList, roles: ['physio', 'reception_admin', 'super_admin'] },
    { href: '/dashboard/today-registrations', label: "Today's Registrations", icon: ClipboardList, roles: ['reception_admin', 'super_admin'] },
    { href: '/dashboard/patients', label: 'All Patients', icon: Users, roles: ['physio', 'reception_admin', 'super_admin'] },
    { href: '/dashboard/appointments', label: 'Appointments', icon: Calendar, roles: ['reception_admin', 'super_admin'] },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings, roles: ['super_admin'] },
  ];

  const userRole = user?.role?.toLowerCase();

  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground h-screen sticky top-0 shadow-2xl transition-colors duration-300">
      {/* Premium Dark Logo Header */}
      <div className="p-6 flex items-center justify-between border-b border-sidebar-border bg-sidebar">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-primary/10 text-primary rounded-xl border border-primary/20">
            <Activity className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-extrabold tracking-tight leading-none text-foreground">GCU PhysioCare</span>
            <span className="text-[9px] text-zinc-450 uppercase tracking-widest font-extrabold mt-1">Rehab Clinic</span>
          </div>
        </div>
        <ThemeToggle />
      </div>

      {/* Navigation menu list */}
      <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
        {links
          .filter((link) => link.roles.includes(userRole))
          .map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;

            return (
              <Link key={link.href} href={link.href} className="block">
                <Button
                  variant={isActive ? 'secondary' : 'ghost'}
                  className={cn(
                    'w-full justify-start gap-3 text-xs font-semibold h-10 px-3 rounded-xl transition-all duration-300 active:scale-95 hover:translate-x-1',
                    isActive 
                      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 font-bold border border-primary/10' 
                      : 'text-zinc-550 hover:text-foreground hover:bg-muted/40'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                </Button>
              </Link>
            );
          })}
      </nav>

      {/* Profile & Sign Out Widget Footer */}
      <div className="p-4 border-t border-sidebar-border bg-sidebar space-y-3">
        <div className="px-4 py-3 bg-muted/30 rounded-xl border border-sidebar-border">
          <p className="text-xs font-bold text-foreground">{user?.name}</p>
          <p className="text-[9px] text-primary uppercase font-extrabold mt-0.5 tracking-wider">
            {userRole?.replace('_', ' ')}
          </p>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => signOut({ callbackUrl: '/' })} 
          className="w-full text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 rounded-xl flex items-center justify-center gap-2 h-10 transition-all duration-300 active:scale-95"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}
