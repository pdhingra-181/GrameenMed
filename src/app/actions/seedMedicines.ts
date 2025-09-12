
'use server';

import { admin } from '@/lib/firebase-admin';

const sampleMedicines = [
  {
    name: 'Paracetamol 500mg',
    category: 'Pain Relief',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2023-01-15',
    dateOfExpiry: '2026-01-14',
    price: 5.99,
    isAvailable: true,
  },
  {
    name: 'Amoxicillin 250mg',
    category: 'Antibiotic',
    manufacturer: 'MediCare',
    dateOfManufacture: '2023-05-20',
    dateOfExpiry: '2025-05-19',
    price: 12.50,
    isAvailable: true,
  },
  {
    name: 'Metformin 850mg',
    category: 'Diabetes Care',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2022-11-10',
    dateOfExpiry: '2024-11-09',
    price: 8.75,
    isAvailable: false,
  },
  {
    name: 'Aspirin 81mg',
    category: 'Cardiac Care',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2023-08-01',
    dateOfExpiry: '2026-07-31',
    price: 4.25,
    isAvailable: true,
  },
  {
    name: 'Cetirizine 10mg',
    category: 'Cold & Immunity',
    manufacturer: 'AllergyFree',
    dateOfManufacture: '2023-03-30',
    dateOfExpiry: '2025-03-29',
    price: 7.00,
    isAvailable: true,
  },
  {
    name: 'Omeprazole 20mg',
    category: 'Stomach Care',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-09-12',
    dateOfExpiry: '2025-09-11',
    price: 15.00,
    isAvailable: true,
  }
];

export async function seedMedicines() {
  try {
    const db = admin.firestore();
    const batch = db.batch();
    const medicinesCollection = db.collection('medicines');
    
    // Optional: Clear existing data to prevent duplicates on re-seed
    const snapshot = await medicinesCollection.get();
    snapshot.docs.forEach(doc => batch.delete(doc.ref));

    sampleMedicines.forEach(medicine => {
      const docRef = medicinesCollection.doc(); 
      batch.set(docRef, medicine);
    });

    await batch.commit();
    return { success: true, message: `${sampleMedicines.length} medicines seeded.` };
  } catch (error: any) {
    console.error('Error seeding medicines:', error);
    return { success: false, error: 'Failed to seed medicines.' };
  }
}
