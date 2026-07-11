'use server';

import { signIn } from '@/auth';
import { AuthError } from 'next-auth';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
) {
  try {
    await signIn('credentials', formData);
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return 'Invalid email or password.';
        default:
          return 'Something went wrong.';
      }
    }
    throw error;
  }
}

export async function registerStaff(prevState: any, formData: FormData) {
  try {
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as string;

    if (!name || !email || !password || !role) {
      return { success: false, message: 'All fields are required.' };
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { success: false, message: 'Email address is already in use.' };
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
      },
    });

    // If the registered role is PHYSIO, we auto-provision a profile for them in the directory
    if (role === 'PHYSIO') {
      await prisma.physiotherapist.create({
        data: {
          id: name.replace(/\s+/g, '-').toLowerCase(),
          name,
          credentials: 'B.P.T, M.I.A.P',
          specialty_bio: 'Certified physiotherapist at GCU PhysioCare. Committed to personalized patient recovery.',
          photo_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80',
          isActive: true,
        },
      }).catch((e) => {
        console.error("Auto-provisioning physiotherapist directory entry failed:", e);
      });
    }

    return { success: true, message: 'Staff account successfully created! Please sign in.' };
  } catch (error) {
    console.error('Registration error:', error);
    return { success: false, message: 'An unexpected error occurred. Please try again.' };
  }
}
