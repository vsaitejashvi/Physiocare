'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Play, Square, CheckCircle, Clock, Calendar, Lock, ClipboardList, CheckCircle2, ChevronRight, AlertTriangle 
} from 'lucide-react';
import { 
  startFollowUpSession, stopFollowUpSession, completeFollowUpSession 
} from '@/app/actions/booking';

interface FollowUpItem {
  id: string;
  day_number: number;
  notes: string | null;
  completed_at: Date | string | null;
  session_start: Date | string | null;
  session_end: Date | string | null;
}

interface FollowUpManagerProps {
  packageId: string;
  totalDays: number;
  followUps: FollowUpItem[];
  isReadOnly: boolean;
}

export default function FollowUpManager({ packageId, totalDays, followUps, isReadOnly }: FollowUpManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [notes, setNotes] = useState<string>('');
  const [customDate, setCustomDate] = useState<string>(
    new Date().toISOString().substring(0, 10)
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Active ticking timer state
  const [tickerSeconds, setTickerSeconds] = useState<number>(0);

  // Order follow ups by day number
  const sortedFollowUps = [...followUps].sort((a, b) => a.day_number - b.day_number);

  // Find the next active uncompleted follow-up
  const activeFollowUp = sortedFollowUps.find(f => f.completed_at === null);

  // Timer runner effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeFollowUp && activeFollowUp.session_start && !activeFollowUp.session_end) {
      const startTime = new Date(activeFollowUp.session_start).getTime();
      
      const updateTicker = () => {
        const diffMs = Date.now() - startTime;
        setTickerSeconds(Math.max(0, Math.floor(diffMs / 1000)));
      };
      
      updateTicker();
      interval = setInterval(updateTicker, 1000);
    } else {
      setTickerSeconds(0);
    }
    return () => clearInterval(interval);
  }, [activeFollowUp]);

  // Format ticker seconds to MM:SS or HH:MM:SS
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Helper to compute duration of completed session
  const getSessionDuration = (start: Date | string | null, end: Date | string | null) => {
    if (!start || !end) return null;
    const diffMs = new Date(end).getTime() - new Date(start).getTime();
    const diffMins = Math.round(diffMs / 60000);
    return diffMins > 0 ? diffMins : 1; // Default min 1 min
  };

  const handleStartTimer = () => {
    if (!activeFollowUp || isReadOnly) return;
    setErrorMsg(null);
    startTransition(async () => {
      const res = await startFollowUpSession(activeFollowUp.id);
      if (!res.success) {
        setErrorMsg(res.message || 'Failed to start the session timer.');
      }
    });
  };

  const handleStopTimer = () => {
    if (!activeFollowUp || isReadOnly) return;
    setErrorMsg(null);
    startTransition(async () => {
      const res = await stopFollowUpSession(activeFollowUp.id);
      if (!res.success) {
        setErrorMsg(res.message || 'Failed to stop the session timer.');
      }
    });
  };

  const handleCompleteDay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFollowUp || isReadOnly) return;
    setErrorMsg(null);

    if (!notes.trim()) {
      setErrorMsg('Please write a short note describing the treatment progression/improvement.');
      return;
    }

    startTransition(async () => {
      const res = await completeFollowUpSession(activeFollowUp.id, notes, customDate);
      if (res.success) {
        setNotes('');
      } else {
        setErrorMsg(res.message || 'Failed to complete the follow-up day.');
      }
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 1. Days Tracker List Panel */}
      <div className="lg:col-span-1 space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
          <ClipboardList className="w-4 h-4" />
          Treatment Timeline
        </h3>
        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
          {sortedFollowUps.map((item) => {
            const isCompleted = item.completed_at !== null;
            const isActive = activeFollowUp && activeFollowUp.id === item.id;
            const duration = getSessionDuration(item.session_start, item.session_end);

            return (
              <div 
                key={item.id}
                className={`rounded-xl border p-3.5 transition-all text-xs relative ${
                  isCompleted 
                    ? 'border-secondary/20 bg-secondary/5' 
                    : isActive
                      ? 'border-primary/30 bg-primary/5 ring-1 ring-primary'
                      : 'border-border bg-card opacity-70'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`font-bold text-sm ${isActive ? 'text-primary' : isCompleted ? 'text-secondary' : 'text-zinc-555 dark:text-zinc-450'}`}>
                    Day {item.day_number}
                  </span>
                  
                  {isCompleted ? (
                    <span className="flex items-center gap-1 bg-secondary/10 text-secondary px-2 py-0.5 rounded-full font-semibold scale-90">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                    </span>
                  ) : isActive ? (
                    <span className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold animate-pulse scale-90">
                      Active
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full scale-90">
                      <Lock className="w-3 h-3" /> Locked
                    </span>
                  )}
                </div>

                {isCompleted ? (
                  <div className="space-y-1 text-zinc-650 dark:text-zinc-400">
                    <p className="italic font-medium">"{item.notes}"</p>
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-zinc-450">
                      <span className="flex items-center gap-0.5">
                        <Calendar className="w-3 h-3" />
                        {new Date(item.completed_at!).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
                      </span>
                      {duration && (
                        <span className="flex items-center gap-0.5">
                          <Clock className="w-3 h-3" />
                          {duration} mins
                        </span>
                      )}
                    </div>
                  </div>
                ) : isActive ? (
                  <p className="text-zinc-500 font-medium">Currently in progress. Perform details entry on workspace.</p>
                ) : (
                  <p className="text-zinc-400">Locked until Day {item.day_number - 1} is finalized.</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Active Day Workspace detail panel */}
      <div className="lg:col-span-2">
        {activeFollowUp ? (
          <Card className="border-border shadow-md">
            <CardHeader className="border-b border-border bg-muted/10">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Follow-Up Session Workspace</CardTitle>
                  <CardDescription>Day {activeFollowUp.day_number} of {totalDays} Package</CardDescription>
                </div>
                {isReadOnly && (
                  <span className="bg-amber-100 dark:bg-amber-950/30 text-amber-800 dark:text-amber-400 px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 border border-amber-200 dark:border-amber-900/30">
                    <Lock className="w-3.5 h-3.5" /> Read-Only (Admin/Locked)
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">

              {/* A. Session Timer Panel */}
              <div className="border border-border rounded-xl p-5 bg-primary/5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <h4 className="font-bold text-sm text-foreground flex items-center justify-center sm:justify-start gap-1">
                    <Clock className="w-4 h-4 text-primary" />
                    Clinical Session Timer
                  </h4>
                  <p className="text-xs text-zinc-555 dark:text-zinc-400 max-w-sm">
                    Record treatment duration directly to clinical audit sheets. controlled only by physiotherapist.
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  {/* Timer Display */}
                  <div className="bg-zinc-950 text-emerald-400 px-4 py-2 rounded-xl font-mono text-xl tracking-wider shadow-inner border border-zinc-850">
                    {activeFollowUp.session_start && !activeFollowUp.session_end ? (
                      formatTime(tickerSeconds)
                    ) : activeFollowUp.session_start && activeFollowUp.session_end ? (
                      `${getSessionDuration(activeFollowUp.session_start, activeFollowUp.session_end)} mins`
                    ) : (
                      '00:00'
                    )}
                  </div>

                  {/* Actions */}
                  {!isReadOnly && (
                    <div className="flex gap-2">
                      {!activeFollowUp.session_start ? (
                        <Button 
                          type="button" 
                          onClick={handleStartTimer}
                          disabled={isPending}
                          className="bg-primary hover:bg-primary/90 text-white font-semibold shadow-sm h-10 rounded-xl px-4"
                        >
                          <Play className="w-4 h-4 mr-1.5 fill-current" /> Start
                        </Button>
                      ) : !activeFollowUp.session_end ? (
                        <Button 
                          type="button" 
                          onClick={handleStopTimer}
                          disabled={isPending}
                          className="bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-sm h-10 rounded-xl px-4"
                        >
                          <Square className="w-3.5 h-3.5 mr-1.5 fill-current" /> Stop
                        </Button>
                      ) : (
                        <Button 
                          type="button" 
                          onClick={handleStartTimer} // Allow restart if stopped
                          disabled={isPending}
                          variant="outline"
                          className="h-10 rounded-xl px-3"
                        >
                          Restart
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* B. Lightweight Note Form */}
              <form onSubmit={handleCompleteDay} className="space-y-4">
                
                {/* Notice banner if timer not completed */}
                {!isReadOnly && (!activeFollowUp.session_start || !activeFollowUp.session_end) && (
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 rounded-xl text-xs text-amber-800 dark:text-amber-400 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
                    <div>
                      <p className="font-semibold">Timer Verification Alert</p>
                      <p className="text-[11px] mt-0.5 opacity-90">
                        You should start and stop the session timer before completing the daily notes, as treatment duration logs are strictly required.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5 md:col-span-2">
                    <Label htmlFor="session-date" className="text-sm font-semibold">Treatment Date</Label>
                    <div className="relative">
                      <Input
                        id="session-date"
                        type="date"
                        disabled={isReadOnly}
                        value={customDate}
                        onChange={(e) => setCustomDate(e.target.value)}
                        className="h-10 dark:bg-zinc-950/40"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <Label htmlFor="day-notes" className="text-sm font-semibold">Treatment & Progression Notes *</Label>
                    <Textarea
                      id="day-notes"
                      placeholder="e.g. Patient report shoulder stiffness reduced by 20%. Performed active-assisted abduction stretches and scapular mobilizations."
                      rows={4}
                      disabled={isReadOnly}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="dark:bg-zinc-950/40"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/20 dark:text-rose-450 border border-rose-200/50 rounded-lg">
                    {errorMsg}
                  </div>
                )}

                {!isReadOnly && (
                  <Button 
                    type="submit" 
                    disabled={isPending || !activeFollowUp.session_start || !activeFollowUp.session_end}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-md shadow-emerald-600/10 h-11 rounded-xl"
                  >
                    Mark Day {activeFollowUp.day_number} Complete
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                )}
              </form>

            </CardContent>
          </Card>
        ) : (
          <Card className="border-emerald-100 dark:border-emerald-950/60 bg-emerald-50/10 dark:bg-emerald-950/5 shadow-md">
            <CardContent className="p-8 text-center space-y-4">
              <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-150">All Sessions Completed!</h3>
                <p className="text-sm text-zinc-500 max-w-md mx-auto">
                  The clinical treatment program has been successfully finalized. All follow-ups are marked complete.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

    </div>
  );
}
