
'use server';

import { admin } from '@/lib/firebase-admin';

export interface Medicine {
  id: string;
  name: string;
  category: string;
  manufacturer: string;
  dateOfManufacture: string;
  dateOfExpiry: string;
  price: number;
  isAvailable: boolean;
}

export async function getMedicines() {
  try {
    const db = admin.firestore();
    const medicinesSnapshot = await db.collection('medicines').orderBy('name').get();

    if (medicinesSnapshot.empty) {
      return { success: true, medicines: [] };
    }

    const medicines = medicinesSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
      } as Medicine;
    });

    return { success: true, medicines };
  } catch (error: any) {
    console.error('Error fetching medicines:', error);
    return { success: false, medicines: [], error: 'Failed to fetch medicines.' };
  }
}
