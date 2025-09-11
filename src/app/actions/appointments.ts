
'use server';

import { admin } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

interface AppointmentData {
  description: string;
  fileUrl: string | null;
  idToken: string;
}

export async function createAppointment(data: AppointmentData) {
  const { description, fileUrl, idToken } = data;
  try {
    if (!idToken) {
      return { success: false, error: 'Authentication token is missing.' };
    }

    const db = admin.firestore();
    const auth = admin.auth();
    
    const decodedToken = await auth.verifyIdToken(idToken);
    const uid = decodedToken.uid;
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
    return { success: false, error: error.message || 'An unknown server error occurred.' };
  }
}
