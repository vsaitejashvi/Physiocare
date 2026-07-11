'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { notifyBookingAccepted, notifySessionCompleted, notifyPackageCompleted } from '@/lib/notifications';

export async function acceptBooking(
  bookingId: string,
  physiotherapistId: string
) {
  try {
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'ACCEPTED',
        physiotherapistId,
      },
      include: {
        patient: true,
      },
    });

    // Create a default Assessment record pre-filled with the patient's registered chief complaint
    // BUT only if they do not have a prior assessment record in the database.
    const existingAssessment = await prisma.assessment.findUnique({
      where: { patient_id: booking.patient_id },
    });

    if (!existingAssessment) {
      await prisma.assessment.upsert({
        where: { booking_id: bookingId },
        update: {},
        create: {
          booking_id: bookingId,
          patient_id: booking.patient_id,
          chief_complaint: booking.patient.chief_complaint,
        },
      });
    }

    // Trigger real SMS / WhatsApp notification preview
    await notifyBookingAccepted(booking.patient.name, booking.patient.phone, booking.preferred_time_slot || '');

    revalidatePath('/dashboard');
    revalidatePath(`/dashboard/booking/${bookingId}`);
    return { success: true };
  } catch (error) {
    console.error('Error accepting booking:', error);
    return { success: false, message: "Failed to accept booking" };
  }
}

export async function acceptBookingAction(
  bookingId: string,
  physiotherapistId: string,
  formData?: FormData
): Promise<void> {
  await acceptBooking(bookingId, physiotherapistId);
}


export async function checkInBooking(bookingId: string) {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { patient: true },
    });

    if (!booking) {
      return { success: false, message: 'Booking not found' };
    }

    // Check if patient already has a prior assessment in the database
    const priorAssessment = await prisma.assessment.findUnique({
      where: { patient_id: booking.patient_id },
    });

    // If they have a prior assessment, they skip the assessment editor stage and route straight to IN_PROGRESS (Billing / Follow-Up slots generation)
    await prisma.booking.update({
      where: { id: bookingId },
      data: {
        checked_in_at: new Date(),
        status: priorAssessment ? 'IN_PROGRESS' : 'CHECKED_IN',
      },
    });

    // If this booking has an assessment associated with it, update the check-in time there as well
    const assessment = await prisma.assessment.findUnique({
      where: { booking_id: bookingId },
    });

    if (assessment) {
      await prisma.assessment.update({
        where: { id: assessment.id },
        data: {
          physio_checked_in_at: new Date(),
        },
      });
    }

    revalidatePath('/dashboard');
    revalidatePath(`/dashboard/booking/${bookingId}`);
    return { success: true };
  } catch (error) {
    console.error('Error checking in booking:', error);
    return { success: false, message: 'Failed to check in patient' };
  }
}

export async function saveAssessment(bookingId: string, formData: FormData) {
  try {
    const chief_complaint = formData.get('chief_complaint') as string;
    const subjective_assessment = formData.get('subjective_assessment') as string;
    const special_tests = formData.get('special_tests') as string;
    const investigations_findings = formData.get('investigations_findings') as string;
    const diagnosis = formData.get('diagnosis') as string;
    const short_term_goals = formData.get('short_term_goals') as string;
    const long_term_goals = formData.get('long_term_goals') as string;
    const management_plan = formData.get('management_plan') as string;
    const home_exercises = formData.get('home_exercises') as string;
    const markersJson = formData.get('bodyChartMarkers') as string;

    // Fetch the patient_id from the booking to make sure we can create the assessment
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: { patient_id: true },
    });

    if (!booking) {
      return { success: false, message: 'Booking not found' };
    }

    await prisma.$transaction(async (tx) => {
      const assessment = await tx.assessment.upsert({
        where: { booking_id: bookingId },
        update: {
          chief_complaint,
          subjective_assessment,
          special_tests,
          investigations_findings,
          diagnosis,
          short_term_goals,
          long_term_goals,
          management_plan,
          home_exercises,
        },
        create: {
          booking_id: bookingId,
          patient_id: booking.patient_id,
          chief_complaint,
          subjective_assessment,
          special_tests,
          investigations_findings,
          diagnosis,
          short_term_goals,
          long_term_goals,
          management_plan,
          home_exercises,
        },
      });

      // Delete existing body chart markers for this assessment
      await tx.bodyChartMarker.deleteMany({
        where: { assessment_id: assessment.id },
      });

      // Insert new markers if provided
      if (markersJson) {
        const markers = JSON.parse(markersJson);
        if (Array.isArray(markers) && markers.length > 0) {
          await tx.bodyChartMarker.createMany({
            data: markers.map((m: any) => ({
              assessment_id: assessment.id,
              x: parseFloat(m.x),
              y: parseFloat(m.y),
              view: m.view,
              note: m.note || null,
            })),
          });
        }
      }

      // Update booking status to IN_PROGRESS
      await tx.booking.update({
        where: { id: bookingId },
        data: { status: 'IN_PROGRESS' },
      });
    });

    revalidatePath(`/dashboard/booking/${bookingId}`);
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    console.error('Error saving assessment:', error);
    return { success: false, message: 'Failed to save assessment' };
  }
}

export async function addSession(bookingId: string, sessionNumber: number, formData: FormData) {
  try {
    const notes = formData.get('notes') as string;
    const durationMinutes = Number(formData.get('durationMinutes'));

    await prisma.session.create({
      data: {
        bookingId,
        sessionNumber,
        notes,
        durationMinutes,
        startTime: new Date(Date.now() - durationMinutes * 60000), // Approximate start
        endTime: new Date(),
      },
    });

    revalidatePath(`/dashboard/booking/${bookingId}`);
    return { success: true };
  } catch (error) {
    console.error('Error adding session:', error);
    return { success: false, message: 'Failed to add session' };
  }
}

export async function completeBooking(bookingId: string) {
  try {
    await prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'COMPLETED' },
    });
    revalidatePath('/dashboard');
    revalidatePath(`/dashboard/booking/${bookingId}`);
    return { success: true };
  } catch (error) {
    console.error('Error completing booking:', error);
    return { success: false };
  }
}

export async function recordPaymentAndPackage(bookingId: string, formData: FormData) {
  try {
    const type = formData.get('type') as string; // "SINGLE" or "PACKAGE"
    const total_days = Number(formData.get('total_days'));
    const price = Number(formData.get('price'));
    const amount = Number(formData.get('amount'));
    const mode = formData.get('mode') as string; // "ONLINE", "CASH", "OTHER"
    const utr_reference = formData.get('utr_reference') as string || null;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { patient: true },
    });

    if (!booking) {
      return { success: false, message: 'Booking not found' };
    }

    await prisma.$transaction(async (tx) => {
      // Create package
      const pkg = await (tx as any).package.create({
        data: {
          patient_id: booking.patient_id,
          booking_id: bookingId,
          type,
          total_days,
          price,
        },
      });

      // Create payment
      await tx.payment.create({
        data: {
          patient_id: booking.patient_id,
          booking_id: bookingId,
          amount,
          mode,
          utr_reference,
        },
      });

      // Generate N FollowUps
      // Day 1: auto-complete
      await tx.followUp.create({
        data: {
          package_id: pkg.id,
          day_number: 1,
          notes: 'Initial Consultation & Assessment Treatment',
          completed_at: new Date(),
          session_start: new Date(),
          session_end: new Date(),
        },
      });

      // Days 2 to N: pending
      if (total_days > 1) {
        const pendingFollowUps = Array.from({ length: total_days - 1 }, (_, idx) => ({
          package_id: pkg.id,
          day_number: idx + 2,
          notes: null,
          completed_at: null,
          session_start: null,
          session_end: null,
        }));

        await tx.followUp.createMany({
          data: pendingFollowUps,
        });
      }
    });

    revalidatePath(`/dashboard/booking/${bookingId}`);
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    console.error('Error recording payment & package:', error);
    return { success: false, message: 'Failed to save payment & package information.' };
  }
}

export async function startFollowUpSession(followUpId: string) {
  try {
    const followUp = await prisma.followUp.update({
      where: { id: followUpId },
      data: {
        session_start: new Date(),
      },
      include: {
        package: {
          include: {
            booking: true,
          }
        }
      }
    });

    revalidatePath(`/dashboard/booking/${followUp.package.booking_id}`);
    return { success: true };
  } catch (error) {
    console.error('Error starting session:', error);
    return { success: false, message: 'Failed to start session.' };
  }
}

export async function stopFollowUpSession(followUpId: string) {
  try {
    const followUp = await prisma.followUp.update({
      where: { id: followUpId },
      data: {
        session_end: new Date(),
      },
      include: {
        package: {
          include: {
            booking: true,
          }
        }
      }
    });

    revalidatePath(`/dashboard/booking/${followUp.package.booking_id}`);
    return { success: true };
  } catch (error) {
    console.error('Error stopping session:', error);
    return { success: false, message: 'Failed to stop session.' };
  }
}

export async function completeFollowUpSession(followUpId: string, notes: string, dateStr: string) {
  try {
    const completed_at = dateStr ? new Date(dateStr) : new Date();

    const followUp = await prisma.followUp.update({
      where: { id: followUpId },
      data: {
        notes,
        completed_at,
      },
      include: {
        package: {
          include: {
            booking: {
              include: {
                patient: true,
              }
            },
            follow_ups: true,
          }
        }
      }
    });

    const patientName = followUp.package.booking.patient.name;
    const patientPhone = followUp.package.booking.patient.phone;
    const dayNum = followUp.day_number;
    const totalDays = followUp.package.total_days;

    // Trigger daily progress message
    await notifySessionCompleted(patientName, patientPhone, dayNum, totalDays);

    // Check if all follow ups are completed to complete the booking
    const allCompleted = followUp.package.follow_ups.every(f => f.id === followUpId ? true : f.completed_at !== null);
    if (allCompleted) {
      await prisma.booking.update({
        where: { id: followUp.package.booking_id },
        data: { status: 'COMPLETED' },
      });
      // Trigger package complete congratulatory message
      await notifyPackageCompleted(patientName, patientPhone, totalDays);
    }

    revalidatePath(`/dashboard/booking/${followUp.package.booking_id}`);
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    console.error('Error completing session:', error);
    return { success: false, message: 'Failed to complete session.' };
  }
}

export async function rescheduleBooking(bookingId: string, newTimeSlot: string) {
  try {
    await prisma.booking.update({
      where: { id: bookingId },
      data: {
        preferred_time_slot: newTimeSlot,
      },
    });

    revalidatePath(`/dashboard/booking/${bookingId}`);
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    console.error('Error rescheduling booking:', error);
    return { success: false, message: 'Failed to reschedule.' };
  }
}
