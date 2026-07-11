'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QrCode, Printer, ExternalLink } from 'lucide-react';

export default function ClinicQrCodePanel() {
  const [bookingUrl, setBookingUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Point the QR code directly to the root registration homepage
      setBookingUrl(`${window.location.origin}/`);
    }
  }, []);

  const qrImageUrl = bookingUrl 
    ? `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(bookingUrl)}`
    : '';

  const triggerPrintQr = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>GCU PhysioCare - Check-in QR Code</title>
          <style>
            body {
              font-family: system-ui, -apple-system, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 90vh;
              text-align: center;
              color: #1f2937;
            }
            .container {
              border: 3px solid #059669;
              border-radius: 24px;
              padding: 40px;
              max-width: 450px;
              box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
            }
            h1 {
              font-size: 32px;
              font-weight: 800;
              margin: 0 0 8px 0;
              color: #047857;
            }
            p {
              font-size: 16px;
              color: #4b5563;
              margin: 0 0 24px 0;
            }
            img {
              border: 1px solid #e5e7eb;
              border-radius: 12px;
              padding: 12px;
              background: #fff;
              width: 250px;
              height: 250px;
            }
            .footer {
              margin-top: 24px;
              font-size: 13px;
              font-weight: 600;
              color: #059669;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>GCU PhysioCare</h1>
            <p>Scan to register as a Walk-in or schedule your session</p>
            <img src="${qrImageUrl}" alt="Scan to Book" />
            <div class="footer">Please present your Registration ID at the desk.</div>
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (!bookingUrl) return null;

  return (
    <Card className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-bold flex items-center gap-2">
          <QrCode className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          Reception QR Code
        </CardTitle>
        <CardDescription>Display at the front desk for patient walk-in scanning.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-4">
        
        {/* QR Code Graphic wrapper */}
        <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 rounded-xl flex items-center justify-center">
          <img 
            src={qrImageUrl} 
            alt="Clinic Registration QR Code" 
            className="w-40 h-40 object-contain bg-white rounded p-1" 
          />
        </div>

        {/* Action Controls */}
        <div className="grid grid-cols-2 gap-2 w-full">
          <Button 
            onClick={triggerPrintQr}
            variant="outline" 
            size="sm" 
            className="h-9 text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 hover:border-emerald-300"
          >
            <Printer className="w-3.5 h-3.5 mr-1" />
            Print QR Poster
          </Button>
          <a href={bookingUrl} target="_blank" rel="noreferrer" className="block w-full">
            <Button 
              variant="secondary" 
              size="sm" 
              className="h-9 text-xs font-semibold w-full"
            >
              <ExternalLink className="w-3.5 h-3.5 mr-1" />
              Test Booking
            </Button>
          </a>
        </div>

      </CardContent>
    </Card>
  );
}
