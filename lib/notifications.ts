/**
 * CENTRALIZED NOTIFICATION SERVICE (SMS / WhatsApp Gateway)
 * 
 * To wire in your live credentials:
 * 1. Add Twilio or WhatsApp Business URL/Token to your `.env.local`:
 *    - WHATSAPP_API_KEY="your-api-key"
 *    - WHATSAPP_PHONE_NUMBER_ID="your-phone-id"
 * 2. Swap out the mock send payloads below with a standard fetch() request.
 */

const WHATSAPP_API_KEY = process.env.WHATSAPP_API_KEY;
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;

async function sendNotification(phone: string, message: string) {
  // Format phone number to clean digit-only format
  const cleanPhone = phone.replace(/\D/g, '');

  console.log(`\n--- [DISPATCHING NOTIFICATION] ---`);
  console.log(`To: ${cleanPhone}`);
  console.log(`Message: "${message}"`);
  
  if (WHATSAPP_API_KEY && WHATSAPP_PHONE_NUMBER_ID) {
    console.log(`Status: Connecting to WhatsApp Business API...`);
    try {
      // Live swap-in template for WhatsApp Cloud API
      const url = `https://graph.facebook.com/v18.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${WHATSAPP_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: cleanPhone,
          type: 'text',
          text: { body: message },
        }),
      });
      const data = await response.json();
      console.log(`Status: WhatsApp API response status: ${response.status}`, data);
    } catch (err) {
      console.error(`Status: WhatsApp API connection failed!`, err);
    }
  } else {
    console.log(`Status: [MOCK LOGGED SUCCESS] (Add WHATSAPP_API_KEY env to send real messages)`);
  }
  console.log(`----------------------------------\n`);
}

export async function notifyBookingAccepted(patientName: string, phone: string, timeSlot: string) {
  const time = timeSlot || 'your requested walk-in slot';
  const message = `Hello ${patientName}, your appointment at Physiocare Clinic has been accepted and confirmed for: ${time}. We look forward to seeing you.`;
  await sendNotification(phone, message);
}

export async function notifySessionCompleted(patientName: string, phone: string, dayNum: number, totalDays: number) {
  const message = `Hi ${patientName}, Day ${dayNum} of your ${totalDays}-day physical therapy session is complete. Keep up the great work!`;
  await sendNotification(phone, message);
}

export async function notifyPackageCompleted(patientName: string, phone: string, totalDays: number) {
  const message = `Congratulations ${patientName}! You have successfully completed your ${totalDays}-day care package at Physiocare Clinic. We wish you a healthy recovery!`;
  await sendNotification(phone, message);
}
