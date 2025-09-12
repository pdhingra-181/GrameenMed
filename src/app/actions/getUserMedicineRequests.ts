
'use server';

import { admin } from '@/lib/firebase-admin';

// Helper function to serialize Firestore Timestamps
const serializeTimestamp = (timestamp: any) => {
  if (timestamp && typeof timestamp.toDate === 'function') {
    return {
      _seconds: timestamp.seconds,
      _nanoseconds: timestamp.nanoseconds,
    };
  }
  if (timestamp && timestamp._seconds !== undefined) {
    return timestamp;
  }
  return null;
};

export async function getUserMedicineRequests(userId: string) {
  if (!userId) {
    return { success: false, requests: [], error: 'User not authenticated.' };
  }

  try {
    const db = admin.firestore();
    const requestsSnapshot = await db
      .collection('medicine_requests')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    if (requestsSnapshot.empty) {
      return { success: true, requests: [] };
    }

    const requests = requestsSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: serializeTimestamp(data.createdAt),
      };
    });

    return { success: true, requests };
  } catch (error: any) {
    console.error('Error fetching user medicine requests:', error);
    return { success: false, requests: [], error: 'Failed to fetch medicine requests.' };
  }
}
