'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Activity, Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { signOut } from 'next-auth/react';
import { ThemeToggle } from '@/components/theme-toggle';

interface NavbarProps {
  user?: {
    name?: string | null;
    role?: string | null;
  } | null;
}

export function Navbar({ user }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (window.location.pathname === '/') {
      e.preventDefault();
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        setIsOpen(false);
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md border-b border-zinc-200/50 dark:border-zinc-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 text-primary hover:opacity-90 transition-opacity">
            <div className="p-2 bg-primary/10 text-primary border border-primary/20 rounded-xl shadow-sm flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-sm font-extrabold tracking-tight leading-none text-foreground">GCU PhysioCare</h1>
              <span className="text-[9px] text-zinc-555 uppercase tracking-widest font-extrabold mt-0.5">Rehab Center</span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6 text-xs font-bold uppercase tracking-wider text-zinc-650 dark:text-zinc-400">
            <a href="#home" onClick={(e) => handleScroll(e, 'home')} className="hover:text-primary transition-colors">
              Home
            </a>
            <a href="#about" onClick={(e) => handleScroll(e, 'about')} className="hover:text-primary transition-colors">
              About Us
            </a>
            <a href="#services" onClick={(e) => handleScroll(e, 'services')} className="hover:text-primary transition-colors">
              Services
            </a>
            <Link href="/physios" className="hover:text-primary transition-colors">
              Our Physios
            </Link>
            <Link href="/register" className="text-primary hover:opacity-85 font-extrabold">
              Book Appointment
            </Link>
          </nav>

          {/* Desktop Right Side CTA Action */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-zinc-550 hidden lg:inline">
                  Welcome, <strong className="text-zinc-800 dark:text-zinc-200">{user.name}</strong>
                </span>
                <Link href="/dashboard">
                  <Button size="sm" className="h-9 px-4 bg-primary hover:bg-primary/90 text-white font-semibold flex items-center gap-1.5 rounded-xl text-xs">
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    Dashboard
                  </Button>
                </Link>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => signOut({ callbackUrl: '/' })} 
                  className="h-9 w-9 p-0 text-zinc-400 hover:text-rose-600 rounded-xl"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Link href="/login">
                <Button variant="outline" size="sm" className="h-9 px-4 text-xs font-bold border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all">
                  Clinician Access
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile hamburger menu toggle */}
          <div className="md:hidden flex items-center gap-2">
            <ThemeToggle />
            <button 
              type="button" 
              onClick={toggleMenu} 
              className="p-2 rounded-xl text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900 focus:outline-none"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Dropdown Menu Drawer */}
      {isOpen && (
        <div className="md:hidden border-t border-border bg-card/95 backdrop-blur-md px-4 py-4 space-y-3 animate-in slide-in-from-top-4 duration-200">
          <a href="#home" onClick={(e) => handleScroll(e, 'home')} className="block text-sm font-bold uppercase tracking-wider text-foreground py-1.5 px-3 hover:bg-muted/40 rounded-lg">
            Home
          </a>
          <a href="#about" onClick={(e) => handleScroll(e, 'about')} className="block text-sm font-bold uppercase tracking-wider text-foreground py-1.5 px-3 hover:bg-muted/40 rounded-lg">
            About Us
          </a>
          <a href="#services" onClick={(e) => handleScroll(e, 'services')} className="block text-sm font-bold uppercase tracking-wider text-foreground py-1.5 px-3 hover:bg-muted/40 rounded-lg">
            Services
          </a>
          <Link href="/physios" onClick={toggleMenu} className="block text-sm font-bold uppercase tracking-wider text-foreground py-1.5 px-3 hover:bg-muted/40 rounded-lg">
            Our Physios
          </Link>
          <Link href="/register" onClick={toggleMenu} className="block text-sm font-extrabold uppercase tracking-wider text-primary py-1.5 px-3 hover:bg-muted/40 rounded-lg">
            Book Appointment
          </Link>
          
          <div className="h-px bg-border w-full my-2" />

          {user ? (
            <div className="space-y-2">
              <div className="px-3 text-xs text-zinc-500">
                Logged in: <strong className="text-foreground">{user.name}</strong>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link href="/dashboard" onClick={toggleMenu} className="w-full">
                  <Button size="sm" className="w-full bg-primary text-white rounded-lg text-xs font-semibold">
                    Dashboard
                  </Button>
                </Link>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => { signOut({ callbackUrl: '/' }); toggleMenu(); }} 
                  className="w-full text-xs font-semibold border-rose-200 text-rose-600 rounded-lg"
                >
                  Log Out
                </Button>
              </div>
            </div>
          ) : (
            <Link href="/login" onClick={toggleMenu} className="block w-full">
              <Button variant="outline" size="sm" className="w-full text-xs font-bold border-border text-foreground rounded-lg h-9 hover:bg-muted/40">
                Clinician Access
              </Button>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
