
'use server';

import { admin } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

export async function createAppointment(formData: FormData) {
  try {
    const description = formData.get('description') as string;
    const file = formData.get('file') as File | null;
    const idToken = formData.get('idToken') as string;

    if (!idToken) {
      return { success: false, error: 'Authentication token is missing.' };
    }

    const db = admin.firestore();
    const auth = admin.auth();
    const storage = admin.storage();
    
    const decodedToken = await auth.verifyIdToken(idToken);
    const uid = decodedToken.uid;
    const userRecord = await auth.getUser(uid);

    let fileUrl = null;
    let filePath = null;

    if (file && file.size > 0) {
      const bucket = storage.bucket();
      filePath = `prescriptions/${uid}/${Date.now()}-${file.name}`;
      const fileBuffer = Buffer.from(await file.arrayBuffer());

      const fileUpload = bucket.file(filePath);
      await fileUpload.save(fileBuffer, {
        metadata: {
          contentType: file.type,
        },
      });
      
      // Make the file public to get a URL.
      // For production, you'd use signed URLs for security.
      await fileUpload.makePublic();
      fileUrl = fileUpload.publicUrl();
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
    // Return a serializable error object
    return { success: false, error: error.message || 'An unknown server error occurred.' };
  }
}
