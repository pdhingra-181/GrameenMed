
'use server';

import { admin } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

interface MedicineRequestData {
  medicineName: string;
  patientName: string;
  patientEmail: string;
  description: string;
  fileUrl: string | null;
  uid: string;
}

export async function createMedicineRequest(data: MedicineRequestData) {
  const { medicineName, patientName, patientEmail, description, fileUrl, uid } = data;
  try {
    if (!uid) {
      return { success: false, error: 'User is not authenticated.' };
    }

    const db = admin.firestore();

    const requestData = {
      userId: uid,
      medicineName,
      patientName,
      patientEmail,
      description,
      fileUrl,
      status: 'Pending',
      createdAt: FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection('medicine_requests').add(requestData);

    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('Error creating medicine request:', error);
    const errorMessage = error.message || 'An unknown server error occurred.';
    return { success: false, error: errorMessage };
  }
}
