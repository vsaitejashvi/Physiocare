'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function addPhysiotherapist(formData: FormData) {
  try {
    const name = formData.get('name') as string;
    if (!name) return { success: false, message: 'Name is required' };

    await prisma.physiotherapist.create({
      data: { name },
    });

    revalidatePath('/dashboard/settings');
    return { success: true };
  } catch (error) {
    console.error('Error adding physio:', error);
    return { success: false, message: 'Failed to add therapist' };
  }
}

export async function togglePhysiotherapist(id: string, currentStatus: boolean) {
  try {
    await prisma.physiotherapist.update({
      where: { id },
      data: { isActive: !currentStatus },
    });

    revalidatePath('/dashboard/settings');
    return { success: true };
  } catch (error) {
    console.error('Error toggling physio:', error);
    return { success: false, message: 'Failed to update therapist status' };
  }
}
