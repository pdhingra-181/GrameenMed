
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
      // Firestore Timestamps are not directly serializable for Client Components.
      // We convert them to a plain object that can be JSON.stringified.
      const serializeTimestamp = (timestamp: any) => {
        if (timestamp && typeof timestamp.toDate === 'function') {
           return {
            _seconds: timestamp.seconds,
            _nanoseconds: timestamp.nanoseconds
          };
        }
        // Handle cases where it might already be serialized or a different format
        if (timestamp && timestamp._seconds !== undefined) {
          return timestamp;
        }
        return null;
      };

      return {
        id: doc.id,
        ...data,
        createdAt: serializeTimestamp(data.createdAt),
        meetingTime: data.meetingTime ? serializeTimestamp(data.meetingTime) : null,
        updatedAt: data.updatedAt ? serializeTimestamp(data.updatedAt) : null,
      };
    });

    return { success: true, appointments };
  } catch (error: any) {
    console.error('Error fetching appointments:', error);
    return { success: false, appointments: [], error: 'Failed to fetch appointments.' };
  }
}
