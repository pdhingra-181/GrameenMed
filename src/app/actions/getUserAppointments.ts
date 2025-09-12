
'use server';

import { admin } from '@/lib/firebase-admin';

// Helper function to serialize Firestore Timestamps
const serializeTimestamp = (timestamp: any) => {
  if (timestamp && typeof timestamp.toDate === 'function') {
    return {
      _seconds: timestamp.seconds,
      _nanoseconds: timestamp.nanoseconds,
      toDate: () => new Date(timestamp.seconds * 1000),
    };
  }
  // Handle cases where it might already be serialized
  if (timestamp && timestamp._seconds !== undefined) {
    return {
      ...timestamp,
      toDate: () => new Date(timestamp._seconds * 1000),
    };
  }
  return null;
};

export async function getUserAppointments(userId: string) {
  if (!userId) {
    return { success: false, appointments: [], error: 'User not authenticated.' };
  }

  try {
    const db = admin.firestore();
    const appointmentsSnapshot = await db
      .collection('appointments')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    if (appointmentsSnapshot.empty) {
      return { success: true, appointments: [] };
    }

    const appointments = appointmentsSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: serializeTimestamp(data.createdAt),
        meetingTime: data.meetingTime ? serializeTimestamp(data.meetingTime) : null,
      };
    });

    return { success: true, appointments };
  } catch (error: any) {
    console.error('Error fetching user appointments:', error);
    return { success: false, appointments: [], error: 'Failed to fetch appointments.' };
  }
}
