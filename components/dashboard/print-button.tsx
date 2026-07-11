'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';

export default function PrintButton() {
  return (
    <Button 
      onClick={() => window.print()} 
      className="bg-primary hover:bg-primary/90 text-white font-semibold flex items-center gap-1.5 print:hidden shadow-md cursor-pointer"
    >
      <Printer className="w-4 h-4" /> Print & Save PDF
    </Button>
  );
}
