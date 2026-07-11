import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { notifyBookingAccepted } from '@/lib/notifications';

// Custom notification reminder helper that uses clean logs
async function notifyAppointmentReminder(patientName: string, phone: string, timeSlot: string) {
  // Clear non-digits
  const cleanPhone = phone.replace(/\D/g, '');
  const message = `Reminder: Hello ${patientName}, this is a reminder for your upcoming session at GCU PhysioCare scheduled for: ${timeSlot || 'today'}. Please arrive 10 minutes early.`;
  
  console.log(`\n--- [DISPATCHING APPOINTMENT REMINDER] ---`);
  console.log(`To: ${cleanPhone}`);
  console.log(`Message: "${message}"`);
  console.log(`------------------------------------------\n`);
}

export async function GET(request: Request) {
  try {
    // Find all bookings with status ACCEPTED or IN_PROGRESS that have a preferred_time_slot scheduled
    const bookings = await prisma.booking.findMany({
      where: {
        status: { in: ['ACCEPTED', 'IN_PROGRESS'] },
        preferred_time_slot: { not: null }
      },
      include: {
        patient: true
      }
    });

    const now = new Date();
    let sentCount = 0;

    for (const booking of bookings) {
      if (!booking.preferred_time_slot) continue;
      
      const slotDate = new Date(booking.preferred_time_slot);
      if (isNaN(slotDate.getTime())) continue;

      // Send reminder if the appointment is in the next 24 hours
      const diffMs = slotDate.getTime() - now.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);

      // If appointment is within the next 24 hours, and not in the past
      if (diffHours > 0 && diffHours <= 24) {
        // Check if an appointment_reminder notification already exists for this patient and booking slot
        const existingReminder = await prisma.notification.findFirst({
          where: {
            patient_id: booking.patient_id,
            type: 'appointment_reminder',
            message: { contains: booking.preferred_time_slot }
          }
        });

        if (!existingReminder) {
          const messageText = `Reminder: Hello ${booking.patient.name}, this is a reminder for your upcoming session at GCU PhysioCare scheduled for: ${booking.preferred_time_slot}. Please arrive 10 minutes early.`;
          
          await notifyAppointmentReminder(booking.patient.name, booking.patient.phone, booking.preferred_time_slot);

          // Save notification log to database
          await prisma.notification.create({
            data: {
              patient_id: booking.patient_id,
              type: 'appointment_reminder',
              message: messageText,
              sent_at: new Date(),
              status: 'sent'
            }
          });
          sentCount++;
        }
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: `Reminders processed successfully. Dispatched ${sentCount} reminders.` 
    });
  } catch (error: any) {
    console.error('Error in reminders cron:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
