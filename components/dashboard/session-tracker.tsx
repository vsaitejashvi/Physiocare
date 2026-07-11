'use client';

import { useState, useEffect } from 'react';
import { addSession, completeBooking } from '@/app/actions/booking';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Play, Square, Plus, Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function SessionTracker({
  bookingId,
  sessions,
  packageLimit,
  isCompleted,
}: {
  bookingId: string;
  sessions: any[];
  packageLimit: number;
  isCompleted: boolean;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timerActive, setTimerActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [startTime, setStartTime] = useState<Date | null>(null);
  
  // Form fields
  const [notes, setNotes] = useState('');
  const [duration, setDuration] = useState<number>(0);

  useEffect(() => {
    let interval: any = null;
    if (timerActive) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const handleStartTimer = () => {
    setTimerActive(true);
    setStartTime(new Date());
    setSeconds(0);
  };

  const handleStopTimer = () => {
    setTimerActive(false);
    const mins = Math.ceil(seconds / 60);
    setDuration(mins);
  };

  const handleSubmitSession = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = await addSession(bookingId, sessions.length + 1, formData);
    if (result.success) {
      setNotes('');
      setDuration(0);
      setSeconds(0);
      setStartTime(null);
    }
    setIsSubmitting(false);
  };

  const handleCompleteBooking = async () => {
    setIsSubmitting(true);
    await completeBooking(bookingId);
    setIsSubmitting(false);
  };

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return [
      hrs > 0 ? String(hrs).padStart(2, '0') : null,
      String(mins).padStart(2, '0'),
      String(secs).padStart(2, '0'),
    ]
      .filter(Boolean)
      .join(':');
  };

  const nextSessionNumber = sessions.length + 1;
  const isPackageFull = sessions.length >= packageLimit;

  return (
    <div className="space-y-6">
      {/* Session Progress Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle>Session Progress</CardTitle>
            <CardDescription>
              Track follow-up entries and therapy sessions.
            </CardDescription>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold">
              {sessions.length} / {packageLimit}
            </span>
            <p className="text-xs text-muted-foreground">Sessions Completed</p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="w-full bg-zinc-200 dark:bg-zinc-800 rounded-full h-2.5">
            <div 
              className="bg-primary h-2.5 rounded-full transition-all duration-500" 
              style={{ width: `${(sessions.length / packageLimit) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Log Session Card (if not completed and not package full) */}
      {!isCompleted && !isPackageFull && (
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-primary">
              Log Session #{nextSessionNumber}
            </CardTitle>
            <CardDescription>
              Start the session timer or manually log this visit.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Timer Panel */}
            <div className="flex flex-col items-center justify-center p-6 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-dashed dark:border-zinc-800">
              <span className="text-4xl font-mono font-bold tracking-widest text-zinc-800 dark:text-zinc-200">
                {formatTime(seconds)}
              </span>
              <span className="text-xs text-zinc-500 mt-1">Elapsed Duration</span>
              
              <div className="flex gap-4 mt-4">
                {!timerActive ? (
                  <Button 
                    type="button" 
                    onClick={handleStartTimer} 
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Play className="w-4 h-4 mr-2" /> Start Timer
                  </Button>
                ) : (
                  <Button 
                    type="button" 
                    onClick={handleStopTimer} 
                    variant="destructive"
                  >
                    <Square className="w-4 h-4 mr-2" /> Stop Timer
                  </Button>
                )}
              </div>
            </div>

            {/* Session Entry Form */}
            <form onSubmit={handleSubmitSession} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="notes">Session Progress Notes *</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record treatment administered, client responses, and exercises performed."
                  required
                />
              </div>

              <div className="space-y-2 max-w-[200px]">
                <Label htmlFor="durationMinutes">Duration (Minutes) *</Label>
                <Input
                  id="durationMinutes"
                  name="durationMinutes"
                  type="number"
                  min="1"
                  required
                  value={duration || ''}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  placeholder="e.g., 45"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={isSubmitting || !notes}>
                  <Plus className="w-4 h-4 mr-2" /> Log Session
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Complete Booking Card (when package full) */}
      {!isCompleted && isPackageFull && (
        <Card className="border-green-200 bg-green-50/20 dark:bg-green-950/10 dark:border-green-900/50">
          <CardHeader>
            <CardTitle className="text-green-700 dark:text-green-400">Package Sessions Completed</CardTitle>
            <CardDescription>
              All {packageLimit} sessions in this package have been logged. You can now mark the treatment as completed.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleCompleteBooking} 
              disabled={isSubmitting} 
              className="w-full bg-green-600 hover:bg-green-700 text-white"
            >
              <Check className="w-4 h-4 mr-2" /> Mark Treatment as Completed
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Sessions History */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold tracking-tight">Session History</h3>
        
        {sessions.map((session) => (
          <Card key={session.id} className="shadow-sm">
            <CardContent className="pt-6">
              <div className="flex justify-between items-start mb-2">
                <Badge variant="secondary">Session #{session.sessionNumber}</Badge>
                <span className="text-xs text-zinc-500">
                  {new Date(session.createdAt).toLocaleDateString()} at{' '}
                  {new Date(session.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-2 whitespace-pre-wrap">
                {session.notes}
              </p>
              {session.durationMinutes && (
                <div className="text-xs text-zinc-500 mt-4 flex justify-between">
                  <span>Duration: {session.durationMinutes} mins</span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {sessions.length === 0 && (
          <div className="p-6 text-center text-zinc-500 border border-dashed rounded-lg">
            No sessions logged yet.
          </div>
        )}
      </div>
    </div>
  );
}
