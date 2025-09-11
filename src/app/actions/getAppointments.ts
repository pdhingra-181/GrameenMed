
'use server';

import { admin } from '@/lib/firebase-admin';

export async function getAppointments() {
  try {
    const db = admin.firestore();
    const appointmentsSnapshot = await db.collection('appointments').orderBy('createdAt', 'desc').get();

    if (appointmentsSnapshot.empty) {
      return { success: true, appointments: [] };
    }

    const appointments = appointmentsSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        // Ensure createdAt is serializable
        createdAt: data.createdAt ? JSON.parse(JSON.stringify(data.createdAt)) : null,
      };
    });

    return { success: true, appointments };
  } catch (error: any) {
    console.error('Error fetching appointments:', error);
    return { success: false, appointments: [], error: 'Failed to fetch appointments.' };
  }
}
