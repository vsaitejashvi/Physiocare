'use client';

import { useState } from 'react';
import { saveAssessment } from '@/app/actions/booking';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Check, Edit, FileText, Lock } from 'lucide-react';
import BodyChart, { Marker } from './body-chart';
import SpecialTests, { TestRow } from './special-tests';

export default function AssessmentForm({
  bookingId,
  existingAssessment,
  registeredChiefComplaint,
  isReadOnly = false,
}: {
  bookingId: string;
  existingAssessment: any;
  registeredChiefComplaint?: string;
  isReadOnly?: boolean;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  // Parse existing body chart markers from database format
  const [markers, setMarkers] = useState<Marker[]>(() => {
    if (existingAssessment?.body_chart_markers) {
      return existingAssessment.body_chart_markers.map((m: any) => ({
        id: m.id,
        x: m.x,
        y: m.y,
        view: m.view as 'front' | 'back',
        note: m.note || '',
      }));
    }
    return [];
  });

  // Parse existing special tests JSON
  const [tests, setTests] = useState<TestRow[]>(() => {
    if (existingAssessment?.special_tests) {
      try {
        return JSON.parse(existingAssessment.special_tests);
      } catch (e) {
        console.error('Failed to parse special tests:', e);
      }
    }
    return [];
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isReadOnly) return;
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    // Append the stringified arrays
    formData.set('bodyChartMarkers', JSON.stringify(markers));
    formData.set('special_tests', JSON.stringify(tests));

    const result = await saveAssessment(bookingId, formData);
    if (result.success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
    setIsSubmitting(false);
  };

  return (
    <Card className="shadow-lg border-border relative overflow-hidden">
      {/* Decorative colored bar */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary" />
      
      <CardHeader className="pb-4">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Clinical Initial Assessment
            </CardTitle>
            <CardDescription>
              Physiotherapy diagnostic profile and management plan.
            </CardDescription>
          </div>
          {isReadOnly && (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 rounded-full text-xs font-semibold select-none border border-zinc-200/30">
              <Lock className="w-3.5 h-3.5" /> Read-Only View
            </span>
          )}
        </div>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* 1. Chief Complaint */}
          <div className="space-y-2">
            <Label htmlFor="chief_complaint" className="font-semibold text-sm">
              1. Chief Complaint <span className="text-rose-500">*</span>
            </Label>
            {isReadOnly ? (
              <p className="text-sm p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 font-medium">
                {existingAssessment?.chief_complaint || registeredChiefComplaint || 'No chief complaint recorded.'}
              </p>
            ) : (
              <Input
                id="chief_complaint"
                name="chief_complaint"
                defaultValue={existingAssessment?.chief_complaint || registeredChiefComplaint || ''}
                placeholder="e.g. Pain in lower back and neck stiffness"
                required
              />
            )}
          </div>

          <div className="h-px bg-zinc-200/50 dark:bg-zinc-800 w-full" />

          {/* 2. Subjective Assessment */}
          <div className="space-y-2">
            <Label htmlFor="subjective_assessment" className="font-semibold text-sm">
              2. Subjective Assessment <span className="text-rose-500">*</span>
            </Label>
            <span className="text-xs text-zinc-400 block -mt-1.5">
              Patient's description: symptoms, history, aggravating & relieving factors.
            </span>
            {isReadOnly ? (
              <p className="text-sm p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 whitespace-pre-wrap min-h-[60px] text-zinc-650 dark:text-zinc-300">
                {existingAssessment?.subjective_assessment || 'No subjective description recorded.'}
              </p>
            ) : (
              <Textarea
                id="subjective_assessment"
                name="subjective_assessment"
                defaultValue={existingAssessment?.subjective_assessment || ''}
                placeholder="What does the patient describe? When did it start? What makes it better or worse?"
                className="min-h-[100px]"
                required
              />
            )}
          </div>

          <div className="h-px bg-zinc-200/50 dark:bg-zinc-800 w-full" />

          {/* 3. Body Chart (Pain Visual Map) */}
          <div className="space-y-2">
            <Label className="font-semibold text-sm">
              3. Visual Pain Body Chart
            </Label>
            <span className="text-xs text-zinc-400 block -mt-1.5">
              Indicate locations of pain, stiffness, or numbness by clicking on the silhouette.
            </span>
            <BodyChart
              markers={markers}
              onChange={setMarkers}
              isReadOnly={isReadOnly}
            />
          </div>

          <div className="h-px bg-zinc-200/50 dark:bg-zinc-800 w-full" />

          {/* 4. Special Tests */}
          <div className="space-y-2">
            <Label className="font-semibold text-sm">
              4. Special Tests
            </Label>
            <span className="text-xs text-zinc-400 block -mt-1.5">
              Specific orthopaedic, neurological, or physical therapy test names and results.
            </span>
            <SpecialTests
              initialTests={tests}
              onChange={setTests}
              isReadOnly={isReadOnly}
            />
          </div>

          <div className="h-px bg-zinc-200/50 dark:bg-zinc-800 w-full" />

          {/* 5. Investigations & Findings */}
          <div className="space-y-2">
            <Label htmlFor="investigations_findings" className="font-semibold text-sm">
              5. Investigations & Findings
            </Label>
            <span className="text-xs text-zinc-400 block -mt-1.5">
              Imaging, MRI scans, X-rays, lab findings, or medical diagnoses.
            </span>
            {isReadOnly ? (
              <p className="text-sm p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 whitespace-pre-wrap min-h-[60px] text-zinc-650 dark:text-zinc-300">
                {existingAssessment?.investigations_findings || 'No investigations documented.'}
              </p>
            ) : (
              <Textarea
                id="investigations_findings"
                name="investigations_findings"
                defaultValue={existingAssessment?.investigations_findings || ''}
                placeholder="Include summaries of MRI, X-Ray, reports, or physician diagnostic findings..."
                className="min-h-[80px]"
              />
            )}
          </div>

          <div className="h-px bg-zinc-200/50 dark:bg-zinc-800 w-full" />

          {/* 5b. Clinical Diagnosis */}
          <div className="space-y-2">
            <Label htmlFor="diagnosis" className="font-semibold text-sm">
              5b. Clinical Diagnosis
            </Label>
            <span className="text-xs text-zinc-400 block -mt-1.5">
              Specific clinical diagnosis, ICD code, or condition name.
            </span>
            {isReadOnly ? (
              <p className="text-sm p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 whitespace-pre-wrap min-h-[60px] text-zinc-650 dark:text-zinc-300">
                {existingAssessment?.diagnosis || 'No clinical diagnosis documented.'}
              </p>
            ) : (
              <Textarea
                id="diagnosis"
                name="diagnosis"
                defaultValue={existingAssessment?.diagnosis || ''}
                placeholder="e.g. Adhesive Capsulitis, L4-L5 Disc Protrusion..."
                className="min-h-[80px]"
              />
            )}
          </div>

          <div className="h-px bg-zinc-200/50 dark:bg-zinc-800 w-full" />

          {/* 6. Problem List (Goals) */}
          <div className="space-y-4">
            <Label className="font-semibold text-sm block">
              6. Problem List & Clinical Goals
            </Label>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="short_term_goals" className="text-xs font-semibold text-zinc-500">
                  Short-Term Goals <span className="text-rose-500">*</span>
                </Label>
                {isReadOnly ? (
                  <p className="text-sm p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 whitespace-pre-wrap min-h-[60px] text-zinc-650 dark:text-zinc-300">
                    {existingAssessment?.short_term_goals || 'No short-term goals recorded.'}
                  </p>
                ) : (
                  <Textarea
                    id="short_term_goals"
                    name="short_term_goals"
                    defaultValue={existingAssessment?.short_term_goals || ''}
                    placeholder="e.g. Reduce pain level, restore shoulder flexion to 90 degrees in 1 week..."
                    className="min-h-[80px]"
                    required
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="long_term_goals" className="text-xs font-semibold text-zinc-500">
                  Long-Term Goals <span className="text-rose-500">*</span>
                </Label>
                {isReadOnly ? (
                  <p className="text-sm p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 whitespace-pre-wrap min-h-[60px] text-zinc-650 dark:text-zinc-300">
                    {existingAssessment?.long_term_goals || 'No long-term goals recorded.'}
                  </p>
                ) : (
                  <Textarea
                    id="long_term_goals"
                    name="long_term_goals"
                    defaultValue={existingAssessment?.long_term_goals || ''}
                    placeholder="e.g. Return to playing sports, independent stair climbing, full posture correction..."
                    className="min-h-[80px]"
                    required
                  />
                )}
              </div>
            </div>
          </div>

          <div className="h-px bg-zinc-200/50 dark:bg-zinc-800 w-full" />

          {/* 7. Management/Treatment Plan */}
          <div className="space-y-2">
            <Label htmlFor="management_plan" className="font-semibold text-sm">
              7. Management / Treatment Plan <span className="text-rose-500">*</span>
            </Label>
            <span className="text-xs text-zinc-400 block -mt-1.5">
              Modalities, manipulation, exercises, frequencies, and projected clinical durations.
            </span>
            {isReadOnly ? (
              <p className="text-sm p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 whitespace-pre-wrap min-h-[60px] text-zinc-650 dark:text-zinc-300">
                {existingAssessment?.management_plan || 'No treatment plan recorded.'}
              </p>
            ) : (
              <Textarea
                id="management_plan"
                name="management_plan"
                defaultValue={existingAssessment?.management_plan || ''}
                placeholder="Include active therapies, dry-needling, electrotherapy, session schedule, etc..."
                className="min-h-[80px]"
                required
              />
            )}
          </div>

          <div className="h-px bg-zinc-200/50 dark:bg-zinc-800 w-full" />

          {/* 8. Home Exercises */}
          <div className="space-y-2">
            <Label htmlFor="home_exercises" className="font-semibold text-sm text-primary flex items-center gap-1.5">
              8. Home Exercise Program (HEP) <span className="text-rose-500">*</span>
            </Label>
            <span className="text-xs text-zinc-400 block -mt-1.5">
              Patient instructions to perform independently between sessions. (Generated as a standalone report later).
            </span>
            {isReadOnly ? (
              <p className="text-sm p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 whitespace-pre-wrap min-h-[60px] text-zinc-650 dark:text-zinc-300">
                {existingAssessment?.home_exercises || 'No home exercises recorded.'}
              </p>
            ) : (
              <Textarea
                id="home_exercises"
                name="home_exercises"
                defaultValue={existingAssessment?.home_exercises || ''}
                placeholder="List specific stretches, counts, frequencies (e.g. Hamstring stretches 3x daily)..."
                className="min-h-[100px] border-border focus-visible:ring-primary"
                required
              />
            )}
          </div>

          {/* Save Button */}
          {!isReadOnly && (
            <div className="flex justify-end pt-4 border-t dark:border-zinc-800">
              <Button type="submit" disabled={isSubmitting} size="lg" className="h-11 px-8 font-semibold bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/10 cursor-pointer">
                {isSubmitting ? 'Saving Case File...' : saved ? <><Check className="w-4 h-4 mr-2" /> Assessment Saved</> : 'Save Assessment & Start Treatment'}
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
