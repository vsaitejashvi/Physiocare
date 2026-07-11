'use server';

import prisma from '@/lib/prisma';
import { z } from 'zod';

const registrationSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Valid phone number is required'),
  age: z.coerce.number().min(0, 'Age must be a positive number'),
  address: z.string().min(5, 'Address is required'),
  alt_contact: z.string().nullable().optional(),
  chief_complaint: z.string().min(5, 'Please describe your chief complaint'),
  bookingType: z.enum(['WALK_IN', 'ADVANCE']),
  preferred_time_slot: z.string().nullable().optional(),
  preferred_physio_id: z.string().nullable().optional(),
}).refine((data) => {
  if (data.bookingType === 'ADVANCE' && (!data.preferred_time_slot || data.preferred_time_slot.trim() === '')) {
    return false;
  }
  return true;
}, {
  message: 'Preferred time slot is required for advance booking',
  path: ['preferred_time_slot'],
});

export async function submitRegistration(prevState: any, formData: FormData) {
  try {
    const rawData = {
      name: formData.get('name'),
      phone: formData.get('phone'),
      age: formData.get('age'),
      address: formData.get('address'),
      alt_contact: formData.get('alt_contact'),
      chief_complaint: formData.get('chief_complaint'),
      bookingType: formData.get('bookingType'),
      preferred_time_slot: formData.get('preferred_time_slot'),
      preferred_physio_id: formData.get('preferred_physio_id'),
    };

    const parsed = registrationSchema.safeParse(rawData);

    if (!parsed.success) {
      console.log('ZOD VALIDATION FAILURE:', parsed.error.flatten().fieldErrors);
      return {
        success: false,
        errors: parsed.error.flatten().fieldErrors,
        message: 'Please check your inputs and try again.',
      };
    }

    const { name, phone, age, address, alt_contact, chief_complaint, bookingType, preferred_time_slot, preferred_physio_id } = parsed.data;

    const result = await prisma.$transaction(async (tx) => {
      // Find patient by phone
      let patient = await tx.patient.findFirst({
        where: { phone },
      });

      if (patient) {
        // Update details of existing patient
        patient = await tx.patient.update({
          where: { id: patient.id },
          data: {
            name,
            age,
            address,
            alt_contact: alt_contact || null,
            chief_complaint,
          },
        });
      } else {
        // Generate sequential registration number
        const lastPatient = await tx.patient.findFirst({
          orderBy: { reg_number: 'desc' },
        });
        const nextRegNumber = lastPatient ? lastPatient.reg_number + 1 : 101;

        patient = await tx.patient.create({
          data: {
            reg_number: nextRegNumber,
            name,
            phone,
            age,
            address,
            alt_contact: alt_contact || null,
            chief_complaint,
          },
        });
      }

      // Create booking
      const booking = await tx.booking.create({
        data: {
          patient_id: patient.id,
          status: 'PENDING',
          preferred_time_slot: bookingType === 'ADVANCE' ? preferred_time_slot : 'Walk-in',
          preferred_physio_id: preferred_physio_id || null,
        },
      });

      return {
        regNumber: patient.reg_number,
        bookingId: booking.id,
        bookingType,
        preferred_time_slot: bookingType === 'ADVANCE' ? preferred_time_slot : null,
      };
    });

    return {
      success: true,
      regNumber: result.regNumber,
      bookingType: result.bookingType,
      preferred_time_slot: result.preferred_time_slot,
      message: result.bookingType === 'ADVANCE' 
        ? `Booking request submitted! Your Patient Registration Number is ${result.regNumber}. Preferred slot: ${result.preferred_time_slot}.`
        : `Registration submitted! Your Patient Registration Number is ${result.regNumber}. Please wait in the reception area.`,
    };
  } catch (error) {
    console.error('Registration error:', error);
    return {
      success: false,
      message: 'An unexpected error occurred. Please try again.',
    };
  }
}
