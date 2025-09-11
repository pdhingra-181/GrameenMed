'use server';

import { admin } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

export async function scheduleAppointment(appointmentId: string, meetingTime: Date, meetingId: string) {
  try {
    const db = admin.firestore();
    const appointmentRef = db.collection('appointments').doc(appointmentId);

    await appointmentRef.update({
      status: 'scheduled',
      meetingTime: meetingTime,
      meetingId: meetingId,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return { success: true, message: "Appointment scheduled successfully." };
  } catch (error: any) {
    console.error('Error scheduling appointment:', error);
    return { success: false, error: 'Failed to schedule appointment.' };
  }
}
