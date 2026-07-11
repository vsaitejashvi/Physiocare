'use client';

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, X, AlertCircle } from 'lucide-react';

export interface Marker {
  id?: string;
  x: number; // percentage
  y: number; // percentage
  view: 'front' | 'back';
  note: string;
}

interface BodyChartProps {
  markers: Marker[];
  onChange?: (markers: Marker[]) => void;
  isReadOnly?: boolean;
}

export default function BodyChart({ markers, onChange, isReadOnly = false }: BodyChartProps) {
  const [activeView, setActiveView] = useState<'front' | 'back' | null>(null);
  const [tempCoords, setTempCoords] = useState<{ x: number; y: number } | null>(null);
  const [noteText, setNoteText] = useState('');
  const svgRef = useRef<SVGSVGElement>(null);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isReadOnly) return;

    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    
    // Relative click coordinates as percentage
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    // Determine view based on X coordinate
    // The SVG has width 320: 0-160 is Front, 160-320 is Back
    const view = clickX < 50 ? 'front' : 'back';
    
    // Map absolute percentages back to coordinates relative to their own half
    setTempCoords({ x: clickX, y: clickY });
    setActiveView(view);
    setNoteText('');
  };

  const handleAddMarker = () => {
    if (!tempCoords || !activeView || !onChange) return;

    const newMarker: Marker = {
      x: tempCoords.x,
      y: tempCoords.y,
      view: activeView,
      note: noteText.trim(),
    };

    onChange([...markers, newMarker]);
    setTempCoords(null);
    setActiveView(null);
    setNoteText('');
  };

  const handleDeleteMarker = (indexToDelete: number) => {
    if (isReadOnly || !onChange) return;
    onChange(markers.filter((_, idx) => idx !== indexToDelete));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row items-center gap-6 bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-800/60">
        
        {/* SVG Container */}
        <div className="relative select-none shrink-0 mx-auto">
          <svg
            ref={svgRef}
            onClick={handleSvgClick}
            viewBox="0 0 320 380"
            className={`w-[320px] h-[380px] bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 ${
              isReadOnly ? 'cursor-default' : 'cursor-crosshair'
            }`}
          >
            {/* FRONT VIEW outline */}
            <g transform="translate(10, 10)">
              {/* Head */}
              <circle cx="70" cy="35" r="16" className="fill-zinc-100 dark:fill-zinc-800 stroke-zinc-400 dark:stroke-zinc-700" strokeWidth="1.5" />
              {/* Neck */}
              <rect x="66" y="51" width="8" height="12" className="fill-zinc-100 dark:fill-zinc-800 stroke-zinc-400 dark:stroke-zinc-700" strokeWidth="1.5" />
              {/* Torso & Hips */}
              <path d="M 45 63 C 45 63, 35 75, 35 90 L 40 180 C 40 190, 48 200, 70 200 C 92 200, 100 190, 100 180 L 105 90 C 105 75, 95 63, 95 63 Z" className="fill-zinc-100 dark:fill-zinc-800 stroke-zinc-400 dark:stroke-zinc-700" strokeWidth="1.5" />
              {/* Left Arm */}
              <path d="M 35 72 L 15 140 L 10 170" strokeWidth="10" strokeLinecap="round" className="stroke-zinc-150 dark:stroke-zinc-800 fill-none" />
              <path d="M 35 72 L 15 140 L 10 170" strokeWidth="7" strokeLinecap="round" className="stroke-zinc-300 dark:stroke-zinc-700 fill-none" />
              {/* Right Arm */}
              <path d="M 105 72 L 125 140 L 130 170" strokeWidth="10" strokeLinecap="round" className="stroke-zinc-150 dark:stroke-zinc-800 fill-none" />
              <path d="M 105 72 L 125 140 L 130 170" strokeWidth="7" strokeLinecap="round" className="stroke-zinc-300 dark:stroke-zinc-700 fill-none" />
              {/* Left Leg */}
              <path d="M 52 200 L 52 280 L 52 350" strokeWidth="14" strokeLinecap="round" className="stroke-zinc-150 dark:stroke-zinc-800 fill-none" />
              <path d="M 52 200 L 52 280 L 52 350" strokeWidth="10" strokeLinecap="round" className="stroke-zinc-300 dark:stroke-zinc-700 fill-none" />
              {/* Right Leg */}
              <path d="M 88 200 L 88 280 L 88 350" strokeWidth="14" strokeLinecap="round" className="stroke-zinc-150 dark:stroke-zinc-800 fill-none" />
              <path d="M 88 200 L 88 280 L 88 350" strokeWidth="10" strokeLinecap="round" className="stroke-zinc-300 dark:stroke-zinc-700 fill-none" />
              {/* Text label */}
              <text x="70" y="375" textAnchor="middle" className="fill-zinc-400 dark:fill-zinc-500 text-[10px] font-bold tracking-widest uppercase">Front View</text>
            </g>

            {/* BACK VIEW outline */}
            <g transform="translate(170, 10)">
              {/* Head */}
              <circle cx="70" cy="35" r="16" className="fill-zinc-100 dark:fill-zinc-800 stroke-zinc-400 dark:stroke-zinc-700" strokeWidth="1.5" />
              {/* Neck */}
              <rect x="66" y="51" width="8" height="12" className="fill-zinc-100 dark:fill-zinc-800 stroke-zinc-400 dark:stroke-zinc-700" strokeWidth="1.5" />
              {/* Torso & Hips */}
              <path d="M 45 63 C 45 63, 35 75, 35 90 L 40 180 C 40 190, 48 200, 70 200 C 92 200, 100 190, 100 180 L 105 90 C 105 75, 95 63, 95 63 Z" className="fill-zinc-100 dark:fill-zinc-800 stroke-zinc-400 dark:stroke-zinc-700" strokeWidth="1.5" />
              {/* Spine indicator line */}
              <line x1="70" y1="65" x2="70" y2="200" className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="1" strokeDasharray="3,3" />
              {/* Left Arm */}
              <path d="M 35 72 L 15 140 L 10 170" strokeWidth="10" strokeLinecap="round" className="stroke-zinc-150 dark:stroke-zinc-800 fill-none" />
              <path d="M 35 72 L 15 140 L 10 170" strokeWidth="7" strokeLinecap="round" className="stroke-zinc-300 dark:stroke-zinc-700 fill-none" />
              {/* Right Arm */}
              <path d="M 105 72 L 125 140 L 130 170" strokeWidth="10" strokeLinecap="round" className="stroke-zinc-150 dark:stroke-zinc-800 fill-none" />
              <path d="M 105 72 L 125 140 L 130 170" strokeWidth="7" strokeLinecap="round" className="stroke-zinc-300 dark:stroke-zinc-700 fill-none" />
              {/* Left Leg */}
              <path d="M 52 200 L 52 280 L 52 350" strokeWidth="14" strokeLinecap="round" className="stroke-zinc-150 dark:stroke-zinc-800 fill-none" />
              <path d="M 52 200 L 52 280 L 52 350" strokeWidth="10" strokeLinecap="round" className="stroke-zinc-300 dark:stroke-zinc-700 fill-none" />
              {/* Right Leg */}
              <path d="M 88 200 L 88 280 L 88 350" strokeWidth="14" strokeLinecap="round" className="stroke-zinc-150 dark:stroke-zinc-800 fill-none" />
              <path d="M 88 200 L 88 280 L 88 350" strokeWidth="10" strokeLinecap="round" className="stroke-zinc-300 dark:stroke-zinc-700 fill-none" />
              {/* Text label */}
              <text x="70" y="375" textAnchor="middle" className="fill-zinc-400 dark:fill-zinc-500 text-[10px] font-bold tracking-widest uppercase">Back View</text>
            </g>

            {/* Split line divider */}
            <line x1="160" y1="10" x2="160" y2="350" className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth="1" strokeDasharray="5,5" />

            {/* Placed Markers */}
            {markers.map((marker, index) => (
              <g key={index} className="group cursor-help">
                <circle
                  cx={`${marker.x}%`}
                  cy={`${marker.y}%`}
                  r="7"
                  className="fill-rose-500 stroke-white dark:stroke-zinc-900 drop-shadow-md transition-transform hover:scale-125"
                  strokeWidth="1.5"
                />
                <text
                  x={`${marker.x}%`}
                  y={`${marker.y + 1}%`}
                  textAnchor="middle"
                  className="fill-white font-bold text-[8px] select-none pointer-events-none"
                >
                  {index + 1}
                </text>
                
                {/* SVG Tooltip */}
                <title>{`Marker ${index + 1}: ${marker.note || 'No description'}`}</title>
              </g>
            ))}

            {/* Temp/New Marker Placement */}
            {tempCoords && (
              <circle
                cx={`${tempCoords.x}%`}
                cy={`${tempCoords.y}%`}
                r="7"
                className="fill-primary stroke-white dark:stroke-zinc-900 animate-ping"
                strokeWidth="1.5"
              />
            )}
          </svg>
        </div>

        {/* Input pane for active view */}
        <div className="flex-1 w-full space-y-4">
          {!isReadOnly ? (
            tempCoords ? (
              <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl space-y-3 animate-in slide-in-from-top-2">
                <div className="flex items-center gap-2 text-primary text-sm font-semibold">
                  <Plus className="w-4 h-4" />
                  Add marker {markers.length + 1} ({activeView})
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="marker-note" className="text-xs">Location Note / Symptoms</Label>
                  <Input
                    id="marker-note"
                    placeholder="e.g. Sharp radiating pain, stiffness"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddMarker();
                      }
                    }}
                    autoFocus
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button type="button" size="sm" variant="ghost" onClick={() => { setTempCoords(null); setActiveView(null); }}>
                    Cancel
                  </Button>
                  <Button type="button" size="sm" onClick={handleAddMarker}>
                    Save Marker
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-sm text-zinc-555 dark:text-zinc-400 leading-relaxed bg-muted/20 p-4 rounded-xl border border-dashed border-border">
                <p className="font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-primary" /> Click Diagram to Drop Marker
                </p>
                Use this body chart to record patient pain locations. Click anywhere on the front or back silhouette to drop a numbered marker and add notes.
              </div>
            )
          ) : (
            <div className="text-xs text-zinc-555 dark:text-zinc-400 bg-muted/20 p-3 rounded-lg border border-border">
              Pain location chart is read-only. Hover or click markers on the diagram to see pain notes.
            </div>
          )}

          {/* List of Placed Markers */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Pain Locations ({markers.length})
            </h4>
            <div className="max-h-[180px] overflow-y-auto space-y-2 pr-1">
              {markers.map((m, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center bg-white dark:bg-zinc-900 p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-sm shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-rose-500 text-white text-xs font-bold">
                      {idx + 1}
                    </span>
                    <div>
                      <span className="text-xs font-semibold uppercase text-zinc-400 mr-2">
                        {m.view}
                      </span>
                      <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                        {m.note || 'No note added'}
                      </span>
                    </div>
                  </div>
                  {!isReadOnly && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="w-7 h-7 text-zinc-400 hover:text-rose-500 rounded-full"
                      onClick={() => handleDeleteMarker(idx)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}

              {markers.length === 0 && (
                <p className="text-xs text-zinc-500 italic py-2">No markers dropped on chart yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
