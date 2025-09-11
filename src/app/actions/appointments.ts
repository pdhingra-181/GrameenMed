
'use server';

import { admin } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

interface AppointmentData {
  description: string;
  fileUrl: string | null;
  uid: string;
}

export async function createAppointment(data: AppointmentData) {
  const { description, fileUrl, uid } = data;
  try {
    if (!uid) {
      return { success: false, error: 'User is not authenticated.' };
    }

    const db = admin.firestore();
    const auth = admin.auth();
    
    const userRecord = await auth.getUser(uid);

    const appointmentData = {
      userId: uid,
      userName: userRecord.displayName || 'Anonymous',
      userPhone: userRecord.phoneNumber || 'N/A',
      description,
      fileUrl,
      status: 'pending',
      createdAt: FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection('appointments').add(appointmentData);

    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('Error creating appointment:', error);
    // Sanitize error message for the client
    const errorMessage = error.code ? `Server error (${error.code})` : 'An unknown server error occurred.';
    return { success: false, error: errorMessage };
  }
}
