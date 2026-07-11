'use client';

import { useState } from 'react';
import { addPhysiotherapist, togglePhysiotherapist } from '@/app/actions/settings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';

export default function PhysioManager({ 
  initialPhysios 
}: { 
  initialPhysios: any[] 
}) {
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const res = await addPhysiotherapist(formData);
    if (res.success) {
      setName('');
    }
    setIsSubmitting(false);
  };

  const handleToggle = async (id: string, active: boolean) => {
    await togglePhysiotherapist(id, active);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="md:col-span-1 h-fit">
        <CardHeader>
          <CardTitle>Add Physiotherapist</CardTitle>
          <CardDescription>Create a new profile for a doctor/therapist.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Alexander"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Adding...' : 'Add Therapist'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Therapist Directory</CardTitle>
          <CardDescription>Manage active physiotherapist listings in the clinic.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Therapist Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {initialPhysios.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>
                    <span 
                      className={`inline-block w-2.5 h-2.5 rounded-full mr-2 ${
                        p.isActive ? 'bg-green-500' : 'bg-red-500'
                      }`} 
                    />
                    {p.isActive ? 'Active' : 'Inactive'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant={p.isActive ? 'outline' : 'default'} 
                      size="sm"
                      onClick={() => handleToggle(p.id, p.isActive)}
                    >
                      {p.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}

              {initialPhysios.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-6 text-gray-500">
                    No therapists found. Add one on the left.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
