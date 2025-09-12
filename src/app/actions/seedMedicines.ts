
'use server';

import { admin } from '@/lib/firebase-admin';

const sampleMedicines = [
  // Pain Relief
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
    name: 'Ibuprofen 400mg',
    category: 'Pain Relief',
    manufacturer: 'MediCare',
    dateOfManufacture: '2023-06-10',
    dateOfExpiry: '2025-06-09',
    price: 7.50,
    isAvailable: true,
  },
  {
    name: 'Diclofenac Gel 30g',
    category: 'Pain Relief',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-02-20',
    dateOfExpiry: '2025-02-19',
    price: 9.20,
    isAvailable: true,
  },
  {
    name: 'Tramadol 50mg',
    category: 'Pain Relief',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2022-12-01',
    dateOfExpiry: '2024-11-30',
    price: 18.00,
    isAvailable: false,
  },
  {
    name: 'Naproxen 500mg',
    category: 'Pain Relief',
    manufacturer: 'MediCare',
    dateOfManufacture: '2023-08-18',
    dateOfExpiry: '2026-08-17',
    price: 11.45,
    isAvailable: true,
  },

  // Antibiotic (can be part of other categories or a general one)
  {
    name: 'Amoxicillin 250mg',
    category: 'Cold & Immunity',
    manufacturer: 'MediCare',
    dateOfManufacture: '2023-05-20',
    dateOfExpiry: '2025-05-19',
    price: 12.50,
    isAvailable: true,
  },
   {
    name: 'Azithromycin 500mg',
    category: 'Cold & Immunity',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2023-10-01',
    dateOfExpiry: '2025-09-30',
    price: 15.75,
    isAvailable: true,
  },


  // Diabetes Care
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
    name: 'Gliclazide 80mg',
    category: 'Diabetes Care',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2023-04-12',
    dateOfExpiry: '2025-04-11',
    price: 10.50,
    isAvailable: true,
  },
  {
    name: 'Insulin Glargine 100IU/ml',
    category: 'Diabetes Care',
    manufacturer: 'MediCare',
    dateOfManufacture: '2023-09-01',
    dateOfExpiry: '2024-08-31',
    price: 25.00,
    isAvailable: true,
  },
   {
    name: 'Sitagliptin 100mg',
    category: 'Diabetes Care',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-07-22',
    dateOfExpiry: '2025-07-21',
    price: 30.10,
    isAvailable: true,
  },
  {
    name: 'Dapagliflozin 10mg',
    category: 'Diabetes Care',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2023-01-25',
    dateOfExpiry: '2026-01-24',
    price: 35.50,
    isAvailable: true,
  },

  // Cardiac Care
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
    name: 'Atorvastatin 20mg',
    category: 'Cardiac Care',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-03-15',
    dateOfExpiry: '2025-03-14',
    price: 14.00,
    isAvailable: true,
  },
  {
    name: 'Lisinopril 10mg',
    category: 'Cardiac Care',
    manufacturer: 'MediCare',
    dateOfManufacture: '2023-05-10',
    dateOfExpiry: '2025-05-09',
    price: 9.80,
    isAvailable: true,
  },
  {
    name: 'Metoprolol 50mg',
    category: 'Cardiac Care',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2022-10-20',
    dateOfExpiry: '2024-10-19',
    price: 11.20,
    isAvailable: false,
  },
  {
    name: 'Clopidogrel 75mg',
    category: 'Cardiac Care',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-11-05',
    dateOfExpiry: '2025-11-04',
    price: 22.00,
    isAvailable: true,
  },

  // Cold & Immunity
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
    name: 'Loratadine 10mg',
    category: 'Cold & Immunity',
    manufacturer: 'AllergyFree',
    dateOfManufacture: '2023-04-19',
    dateOfExpiry: '2025-04-18',
    price: 8.50,
    isAvailable: true,
  },
  {
    name: 'Vitamin C 500mg',
    category: 'Cold & Immunity',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-01-10',
    dateOfExpiry: '2025-01-09',
    price: 6.50,
    isAvailable: true,
  },
  {
    name: 'Zinc Gluconate 50mg',
    category: 'Cold & Immunity',
    manufacturer: 'MediCare',
    dateOfManufacture: '2023-02-15',
    dateOfExpiry: '2026-02-14',
    price: 9.00,
    isAvailable: true,
  },


  // Stomach Care
  {
    name: 'Omeprazole 20mg',
    category: 'Stomach Care',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-09-12',
    dateOfExpiry: '2025-09-11',
    price: 15.00,
    isAvailable: true,
  },
  {
    name: 'Ranitidine 150mg',
    category: 'Stomach Care',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2023-07-07',
    dateOfExpiry: '2025-07-06',
    price: 11.00,
    isAvailable: true,
  },
  {
    name: 'Loperamide 2mg',
    category: 'Stomach Care',
    manufacturer: 'MediCare',
    dateOfManufacture: '2023-01-05',
    dateOfExpiry: '2025-01-04',
    price: 5.50,
    isAvailable: true,
  },
  {
    name: 'Domperidone 10mg',
    category: 'Stomach Care',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-08-21',
    dateOfExpiry: '2025-08-20',
    price: 13.25,
    isAvailable: false,
  },
  {
    name: 'Pantoprazole 40mg',
    category: 'Stomach Care',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2023-10-30',
    dateOfExpiry: '2025-10-29',
    price: 16.80,
    isAvailable: true,
  },
  
  // Liver Care
  {
    name: 'Silymarin with B-complex',
    category: 'Liver Care',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-05-15',
    dateOfExpiry: '2025-05-14',
    price: 20.50,
    isAvailable: true,
  },
  {
    name: 'Ursodeoxycholic Acid 300mg',
    category: 'Liver Care',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2023-02-28',
    dateOfExpiry: '2025-02-27',
    price: 45.00,
    isAvailable: true,
  },
  {
    name: 'L-Ornithine L-Aspartate',
    category: 'Liver Care',
    manufacturer: 'MediCare',
    dateOfManufacture: '2023-09-20',
    dateOfExpiry: '2025-09-19',
    price: 28.00,
    isAvailable: true,
  },
  {
    name: 'Hepatitis B Vaccine',
    category: 'Liver Care',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-01-01',
    dateOfExpiry: '2025-12-31',
    price: 55.00,
    isAvailable: true,
  },
  {
    name: 'Metadoxine 500mg',
    category: 'Liver Care',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2023-06-05',
    dateOfExpiry: '2025-06-04',
    price: 32.75,
    isAvailable: false,
  },

  // Oral Care
  {
    name: 'Chlorhexidine Mouthwash 200ml',
    category: 'Oral Care',
    manufacturer: 'DentalPro',
    dateOfManufacture: '2023-08-10',
    dateOfExpiry: '2025-08-09',
    price: 8.99,
    isAvailable: true,
  },
  {
    name: 'Fluoride Toothpaste 100g',
    category: 'Oral Care',
    manufacturer: 'SmileBright',
    dateOfManufacture: '2023-03-01',
    dateOfExpiry: '2026-02-28',
    price: 4.50,
    isAvailable: true,
  },
  {
    name: 'Numbing Gel for Toothache',
    category: 'Oral Care',
    manufacturer: 'DentalPro',
    dateOfManufacture: '2023-11-11',
    dateOfExpiry: '2025-11-10',
    price: 10.00,
    isAvailable: true,
  },
  {
    name: 'Denture Adhesive Cream',
    category: 'Oral Care',
    manufacturer: 'SmileBright',
    dateOfManufacture: '2022-12-20',
    dateOfExpiry: '2024-12-19',
    price: 12.00,
    isAvailable: true,
  },
  {
    name: 'Fluticasone Nasal Spray',
    category: 'Respiratory',
    manufacturer: 'AllergyFree',
    dateOfManufacture: '2023-09-01',
    dateOfExpiry: '2025-08-31',
    price: 21.00,
    isAvailable: true,
  },

  // Respiratory
  {
    name: 'Salbutamol Inhaler',
    category: 'Respiratory',
    manufacturer: 'MediCare',
    dateOfManufacture: '2023-07-15',
    dateOfExpiry: '2025-07-14',
    price: 25.00,
    isAvailable: true,
  },
  {
    name: 'Budesonide Inhaler',
    category: 'Respiratory',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2023-06-20',
    dateOfExpiry: '2025-06-19',
    price: 45.00,
    isAvailable: true,
  },
  {
    name: 'Montelukast 10mg',
    category: 'Respiratory',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-04-25',
    dateOfExpiry: '2025-04-24',
    price: 18.50,
    isAvailable: true,
  },
  {
    name: 'Guaifenesin Syrup 100ml',
    category: 'Respiratory',
    manufacturer: 'CoughCure',
    dateOfManufacture: '2023-10-10',
    dateOfExpiry: '2025-10-09',
    price: 9.00,
    isAvailable: true,
  },
  {
    name: 'Dextromethorphan Syrup 100ml',
    category: 'Respiratory',
    manufacturer: 'CoughCure',
    dateOfManufacture: '2023-11-01',
    dateOfExpiry: '2025-10-31',
    price: 10.50,
    isAvailable: false,
  },

  // Sexual Health
  {
    name: 'Sildenafil 50mg',
    category: 'Sexual Health',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2023-08-08',
    dateOfExpiry: '2025-08-07',
    price: 30.00,
    isAvailable: true,
  },
  {
    name: 'Tadalafil 10mg',
    category: 'Sexual Health',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-07-18',
    dateOfExpiry: '2025-07-17',
    price: 35.00,
    isAvailable: true,
  },
  {
    name: 'Contraceptive Pills (21 pack)',
    category: 'Sexual Health',
    manufacturer: 'MediCare',
    dateOfManufacture: '2023-09-25',
    dateOfExpiry: '2025-09-24',
    price: 15.00,
    isAvailable: true,
  },
  {
    name: 'Emergency Contraceptive Pill',
    category: 'Sexual Health',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2023-10-02',
    dateOfExpiry: '2025-10-01',
    price: 25.00,
    isAvailable: true,
  },
  {
    name: 'Clotrimazole Cream (for yeast infection)',
    category: 'Sexual Health',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-05-30',
    dateOfExpiry: '2025-05-29',
    price: 12.00,
    isAvailable: true,
  },

  // Elderly Care
  {
    name: 'Calcium + Vitamin D3 Tablets',
    category: 'Elderly Care',
    manufacturer: 'BoneHealth',
    dateOfManufacture: '2023-02-10',
    dateOfExpiry: '2025-02-09',
    price: 15.00,
    isAvailable: true,
  },
  {
    name: 'Ginkgo Biloba 60mg',
    category: 'Elderly Care',
    manufacturer: 'MindWell',
    dateOfManufacture: '2023-04-05',
    dateOfExpiry: '2025-04-04',
    price: 22.00,
    isAvailable: true,
  },
  {
    name: 'Omega-3 Fish Oil 1000mg',
    category: 'Elderly Care',
    manufacturer: 'HealthWell',
    dateOfManufacture: '2023-08-14',
    dateOfExpiry: '2025-08-13',
    price: 19.50,
    isAvailable: true,
  },
  {
    name: 'Donepezil 5mg',
    category: 'Elderly Care',
    manufacturer: 'MediCare',
    dateOfManufacture: '2023-01-20',
    dateOfExpiry: '2025-01-19',
    price: 50.00,
    isAvailable: false,
  },
  {
    name: 'Tamsulosin 0.4mg',
    category: 'Elderly Care',
    manufacturer: 'Pharma Inc.',
    dateOfManufacture: '2023-03-22',
    dateOfExpiry: '2025-03-21',
    price: 28.00,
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
