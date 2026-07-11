'use client';

import { useState } from 'react';
import { acceptBooking } from '@/app/actions/booking';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function AcceptBookingForm({ 
  bookingId, 
  physios 
}: { 
  bookingId: string; 
  physios: any[];
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedPhysio, setSelectedPhysio] = useState('');

  const handleAccept = async () => {
    if (!selectedPhysio) return;
    setIsSubmitting(true);
    await acceptBooking(bookingId, selectedPhysio);
    setIsSubmitting(false);
  };

  return (
    <Card className="border-border shadow-md">
      <CardHeader>
        <CardTitle className="text-primary">Accept this Patient</CardTitle>
        <CardDescription>
          Select your profile below to accept this booking from the queue.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 items-end">
          <div className="space-y-2 flex-1">
            <Select value={selectedPhysio} onValueChange={(val) => setSelectedPhysio(val || '')}>
              <SelectTrigger>
                <SelectValue placeholder="Select Physiotherapist" />
              </SelectTrigger>
              <SelectContent>
                {physios.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button 
            onClick={handleAccept} 
            disabled={!selectedPhysio || isSubmitting}
            className="w-1/3"
          >
            {isSubmitting ? 'Accepting...' : 'Accept'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
