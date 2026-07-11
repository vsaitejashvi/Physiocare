'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash, TestTube } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export interface TestRow {
  name: string;
  result: string;
}

interface SpecialTestsProps {
  initialTests?: TestRow[];
  onChange?: (tests: TestRow[]) => void;
  isReadOnly?: boolean;
}

export default function SpecialTests({ initialTests = [], onChange, isReadOnly = false }: SpecialTestsProps) {
  const [rows, setRows] = useState<TestRow[]>(() => {
    if (initialTests.length > 0) return initialTests;
    return isReadOnly ? [] : [{ name: '', result: '' }];
  });

  // Keep parent component updated
  useEffect(() => {
    if (onChange) {
      onChange(rows.filter(r => r.name.trim() !== ''));
    }
  }, [rows]);

  const handleAddRow = () => {
    if (isReadOnly) return;
    setRows([...rows, { name: '', result: '' }]);
  };

  const handleRemoveRow = (index: number) => {
    if (isReadOnly) return;
    const newRows = rows.filter((_, idx) => idx !== index);
    // Always leave at least one empty row if editable
    setRows(newRows.length === 0 ? [{ name: '', result: '' }] : newRows);
  };

  const handleValueChange = (index: number, field: keyof TestRow, value: string) => {
    if (isReadOnly) return;
    const updated = [...rows];
    updated[index] = { ...updated[index], [field]: value };
    setRows(updated);
  };

  if (isReadOnly) {
    const validRows = rows.filter(r => r.name.trim() !== '');
    return (
      <div className="space-y-2 border rounded-xl overflow-hidden bg-zinc-50/50 dark:bg-zinc-950/20">
        <Table>
          <TableHeader>
            <TableRow className="bg-zinc-100/50 dark:bg-zinc-900/50">
              <TableHead className="font-semibold text-xs text-zinc-500 uppercase tracking-wider">Test Name</TableHead>
              <TableHead className="font-semibold text-xs text-zinc-500 uppercase tracking-wider">Clinical Result</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {validRows.map((r, idx) => (
              <TableRow key={idx} className="border-b last:border-0 border-zinc-200 dark:border-zinc-800">
                <TableCell className="font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                  <TestTube className="w-4 h-4 text-primary" />
                  {r.name}
                </TableCell>
                <TableCell className="text-zinc-600 dark:text-zinc-400 font-medium">{r.result}</TableCell>
              </TableRow>
            ))}

            {validRows.length === 0 && (
              <TableRow>
                <TableCell colSpan={2} className="text-center py-4 text-xs text-zinc-500 italic">
                  No special tests documented.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="border rounded-xl overflow-hidden bg-white dark:bg-zinc-950 shadow-sm">
        <Table>
          <TableHeader className="bg-zinc-50 dark:bg-zinc-900/50">
            <TableRow>
              <TableHead className="font-bold text-xs uppercase tracking-wider w-[45%]">Test Name</TableHead>
              <TableHead className="font-bold text-xs uppercase tracking-wider w-[45%]">Result / Findings</TableHead>
              <TableHead className="w-[10%] text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow key={index} className="border-b last:border-0 border-zinc-100 dark:border-zinc-900">
                <TableCell className="py-2.5">
                  <Input
                    placeholder="e.g. SLR Test, Lachman's, ROM"
                    value={row.name}
                    onChange={(e) => handleValueChange(index, 'name', e.target.value)}
                    className="h-10"
                  />
                </TableCell>
                <TableCell className="py-2.5">
                  <Input
                    placeholder="e.g. Positive, 70 deg pain, Normal"
                    value={row.result}
                    onChange={(e) => handleValueChange(index, 'result', e.target.value)}
                    className="h-10"
                  />
                </TableCell>
                <TableCell className="py-2.5 text-right">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-zinc-400 hover:text-rose-500 rounded-full"
                    onClick={() => handleRemoveRow(index)}
                  >
                    <Trash className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleAddRow}
        className="w-full md:w-auto h-9 text-xs font-semibold gap-1.5 border-dashed border-zinc-300 hover:bg-zinc-50"
      >
        <Plus className="w-3.5 h-3.5" />
        Add Special Test Row
      </Button>
    </div>
  );
}
