
'use server';

import { admin } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

const db = admin.firestore();
const auth = admin.auth();
const storage = admin.storage();

export async function createAppointment(formData: FormData) {
  try {
    const description = formData.get('description') as string;
    const file = formData.get('file') as File | null;
    const idToken = formData.get('idToken') as string;

    if (!idToken) {
      throw new Error('Authentication token is missing.');
    }

    const decodedToken = await auth.verifyIdToken(idToken);
    const uid = decodedToken.uid;
    const userRecord = await auth.getUser(uid);

    let fileUrl = null;
    let filePath = null;

    if (file) {
      const bucket = storage.bucket();
      filePath = `prescriptions/${uid}/${Date.now()}-${file.name}`;
      const fileBuffer = Buffer.from(await file.arrayBuffer());

      await bucket.file(filePath).save(fileBuffer, {
        metadata: {
          contentType: file.type,
        },
      });

      fileUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;
    }

    const appointmentData = {
      userId: uid,
      userName: userRecord.displayName || 'Anonymous',
      userPhone: userRecord.phoneNumber || 'N/A',
      description,
      fileUrl,
      filePath,
      status: 'pending',
      createdAt: FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection('appointments').add(appointmentData);

    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('Error creating appointment:', error);
    return { success: false, error: error.message || 'An unknown error occurred.' };
  }
}
