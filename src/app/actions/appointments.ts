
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
      userEmail: userRecord.email || 'N/A',
      description,
      fileUrl, // This is now a Base64 data URI
      status: 'pending',
      createdAt: FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection('appointments').add(appointmentData);

    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('Error creating appointment:', error);
    const errorMessage = error.message || 'An unknown server error occurred.';
    return { success: false, error: errorMessage };
  }
}
