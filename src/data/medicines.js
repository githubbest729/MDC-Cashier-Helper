// Sample database of medicines commonly sold in Philippine drugstores.
// NOTE: Sample/training data only. Barcodes are placeholders (not real GTINs).
// Always follow the pharmacist's guidance and current Mercury Drug policies.

export const CATEGORIES = [
  'Antibiotics',
  'Pain Relievers',
  'Vitamins',
  'Cough & Cold',
  'Hypertension',
  'Diabetes',
  'Others',
]

// rx: true = prescription required. mercury: commonly sold at Mercury (for trainer filter)
export const MEDICINES = [
  // ---- Pain Relievers ----
  { id: 1, brand: 'Biogesic', generic: 'Paracetamol', ingredient: 'Paracetamol 500 mg', category: 'Pain Relievers', uses: 'Fever, mild to moderate pain, headache', rx: false, mercury: true, barcode: '4800000000011', price: 5.5, notes: 'Do not exceed 4 g/day of paracetamol. Avoid taking with other paracetamol products.' },
  { id: 2, brand: 'Tempra', generic: 'Paracetamol', ingredient: 'Paracetamol (syrup/drops)', category: 'Pain Relievers', uses: 'Fever and pain in children', rx: false, mercury: true, barcode: '4800000000028', price: 120, notes: 'Dose by child weight/age. Check the concentration on the label.' },
  { id: 3, brand: 'Advil', generic: 'Ibuprofen', ingredient: 'Ibuprofen 200 mg', category: 'Pain Relievers', uses: 'Pain, fever, inflammation, dysmenorrhea', rx: false, mercury: true, barcode: '4800000000035', price: 14, notes: 'Take with food. Not advised for people with ulcers or kidney problems.' },
  { id: 4, brand: 'Medicol', generic: 'Ibuprofen', ingredient: 'Ibuprofen 200 mg', category: 'Pain Relievers', uses: 'Headache, body pain, toothache, menstrual pain', rx: false, mercury: true, barcode: '4800000000042', price: 12, notes: 'Take with food to lessen stomach upset.' },
  { id: 5, brand: 'Dolfenal', generic: 'Mefenamic Acid', ingredient: 'Mefenamic Acid 500 mg', category: 'Pain Relievers', uses: 'Pain, dysmenorrhea', rx: false, mercury: true, barcode: '4800000000059', price: 9, notes: 'Take with food. Short-term use only.' },
  { id: 6, brand: 'Ponstan', generic: 'Mefenamic Acid', ingredient: 'Mefenamic Acid 500 mg', category: 'Pain Relievers', uses: 'Pain, dysmenorrhea', rx: false, mercury: false, barcode: '4800000000066', price: 10, notes: 'Take with food.' },
  { id: 7, brand: 'Alaxan FR', generic: 'Ibuprofen + Paracetamol', ingredient: 'Ibuprofen 200 mg + Paracetamol 325 mg', category: 'Pain Relievers', uses: 'Muscle pain, body pain, headache', rx: false, mercury: true, barcode: '4800000000073', price: 11, notes: 'Contains two active ingredients; avoid adding other paracetamol or NSAIDs.' },
  { id: 8, brand: 'Neozep', generic: 'Phenylephrine + Chlorphenamine + Paracetamol', ingredient: 'Phenylephrine 10 mg / Chlorphenamine 2 mg / Paracetamol 500 mg', category: 'Cough & Cold', uses: 'Colds, nasal congestion, runny nose, fever', rx: false, mercury: true, barcode: '4800000000080', price: 8, notes: 'May cause drowsiness. Avoid driving after taking.' },

  // ---- Cough & Cold ----
  { id: 9, brand: 'Bioflu', generic: 'Phenylephrine + Chlorphenamine + Paracetamol', ingredient: 'Phenylephrine 10 mg / Chlorphenamine 2 mg / Paracetamol 500 mg', category: 'Cough & Cold', uses: 'Flu symptoms: fever, colds, body aches', rx: false, mercury: true, barcode: '4800000000097', price: 9, notes: 'May cause drowsiness.' },
  { id: 10, brand: 'Solmux', generic: 'Carbocisteine', ingredient: 'Carbocisteine 500 mg', category: 'Cough & Cold', uses: 'Productive cough with phlegm', rx: false, mercury: true, barcode: '4800000000103', price: 14, notes: 'Mucolytic. Take with plenty of water.' },
  { id: 11, brand: 'Robitussin', generic: 'Dextromethorphan / Guaifenesin', ingredient: 'Varies by variant (DM / Plus)', category: 'Cough & Cold', uses: 'Dry or productive cough (depends on variant)', rx: false, mercury: true, barcode: '4800000000110', price: 180, notes: 'Check the variant on the label. Not for very young children.' },
  { id: 12, brand: 'Lagundi', generic: 'Vitex negundo', ingredient: 'Lagundi leaf extract', category: 'Cough & Cold', uses: 'Cough and mild asthma (herbal)', rx: false, mercury: true, barcode: '4800000000127', price: 10, notes: 'DOH-approved herbal medicine.' },
  { id: 13, brand: 'Allerta', generic: 'Cetirizine', ingredient: 'Cetirizine 10 mg', category: 'Others', uses: 'Allergic rhinitis, hives, itching', rx: false, mercury: true, barcode: '4800000000134', price: 8, notes: 'May cause drowsiness.' },
  { id: 14, brand: 'Claritin', generic: 'Loratadine', ingredient: 'Loratadine 10 mg', category: 'Others', uses: 'Allergy symptoms (less drowsy)', rx: false, mercury: true, barcode: '4800000000141', price: 35, notes: 'Usually once daily.' },

  // ---- Antibiotics (Rx) ----
  { id: 15, brand: 'Amoxil', generic: 'Amoxicillin', ingredient: 'Amoxicillin 500 mg', category: 'Antibiotics', uses: 'Bacterial infections (ear, throat, urinary tract)', rx: true, mercury: true, barcode: '4800000000158', price: 15, notes: 'Prescription required. Ask about penicillin allergy. Complete the full course.' },
  { id: 16, brand: 'Augmentin', generic: 'Amoxicillin + Clavulanic Acid', ingredient: 'Amoxicillin 625 mg / Clavulanate', category: 'Antibiotics', uses: 'Sinus, respiratory, skin infections', rx: true, mercury: true, barcode: '4800000000165', price: 60, notes: 'Prescription required. Take at start of a meal.' },
  { id: 17, brand: 'Zithromax', generic: 'Azithromycin', ingredient: 'Azithromycin 500 mg', category: 'Antibiotics', uses: 'Respiratory and skin infections, STIs', rx: true, mercury: true, barcode: '4800000000172', price: 120, notes: 'Prescription required. Short course.' },
  { id: 18, brand: 'Ciprobay', generic: 'Ciprofloxacin', ingredient: 'Ciprofloxacin 500 mg', category: 'Antibiotics', uses: 'Urinary tract and other bacterial infections', rx: true, mercury: false, barcode: '4800000000189', price: 45, notes: 'Prescription required. Avoid taking with antacids/dairy.' },
  { id: 19, brand: 'Cefalexin (Ceporex)', generic: 'Cefalexin', ingredient: 'Cefalexin 500 mg', category: 'Antibiotics', uses: 'Skin, respiratory, urinary infections', rx: true, mercury: true, barcode: '4800000000196', price: 18, notes: 'Prescription required.' },

  // ---- Vitamins ----
  { id: 20, brand: 'Ceelin', generic: 'Ascorbic Acid (Vitamin C)', ingredient: 'Vitamin C (syrup/drops)', category: 'Vitamins', uses: 'Vitamin C supplement for children', rx: false, mercury: true, barcode: '4800000000202', price: 95, notes: 'Follow age-based dosing on the label.' },
  { id: 21, brand: 'Enervon', generic: 'Multivitamins + Minerals', ingredient: 'Vitamins B-complex, C, E, minerals', category: 'Vitamins', uses: 'Energy and general nutrition support', rx: false, mercury: true, barcode: '4800000000219', price: 8, notes: 'Food supplement; not a medicine for treating disease.' },
  { id: 22, brand: 'Conzace', generic: 'Vitamin C + Zinc + Vitamin E', ingredient: 'Ascorbic Acid / Zinc / Vitamin E', category: 'Vitamins', uses: 'Immune support', rx: false, mercury: true, barcode: '4800000000226', price: 14, notes: 'Food supplement.' },
  { id: 23, brand: 'Stresstabs', generic: 'Multivitamins (B-complex + C)', ingredient: 'B-complex with Vitamin C', category: 'Vitamins', uses: 'Stress and fatigue support', rx: false, mercury: true, barcode: '4800000000233', price: 18, notes: 'Food supplement.' },
  { id: 24, brand: 'Berocca', generic: 'Multivitamins + Minerals', ingredient: 'B-complex, C, calcium, magnesium, zinc', category: 'Vitamins', uses: 'Energy support (effervescent)', rx: false, mercury: false, barcode: '4800000000240', price: 40, notes: 'Dissolve in water.' },

  // ---- Hypertension (Rx) ----
  { id: 25, brand: 'Norvasc', generic: 'Amlodipine', ingredient: 'Amlodipine 5 mg / 10 mg', category: 'Hypertension', uses: 'High blood pressure, angina', rx: true, mercury: true, barcode: '4800000000257', price: 25, notes: 'Prescription required. Maintenance medicine; do not stop suddenly.' },
  { id: 26, brand: 'Losartan (Cozaar)', generic: 'Losartan', ingredient: 'Losartan potassium 50 mg', category: 'Hypertension', uses: 'High blood pressure, kidney protection in diabetes', rx: true, mercury: true, barcode: '4800000000264', price: 20, notes: 'Prescription required. Avoid in pregnancy.' },
  { id: 27, brand: 'Catapres', generic: 'Clonidine', ingredient: 'Clonidine 75 mcg', category: 'Hypertension', uses: 'High blood pressure', rx: true, mercury: false, barcode: '4800000000271', price: 9, notes: 'Prescription required. Do not stop suddenly.' },
  { id: 28, brand: 'Lipitor', generic: 'Atorvastatin', ingredient: 'Atorvastatin 20 mg', category: 'Hypertension', uses: 'High cholesterol (often taken with BP meds)', rx: true, mercury: true, barcode: '4800000000288', price: 38, notes: 'Prescription required.' },
  { id: 29, brand: 'Concor', generic: 'Bisoprolol', ingredient: 'Bisoprolol 5 mg', category: 'Hypertension', uses: 'High blood pressure, heart conditions', rx: true, mercury: false, barcode: '4800000000295', price: 30, notes: 'Prescription required.' },

  // ---- Diabetes (Rx) ----
  { id: 30, brand: 'Glucophage', generic: 'Metformin', ingredient: 'Metformin 500 mg', category: 'Diabetes', uses: 'Type 2 diabetes', rx: true, mercury: true, barcode: '4800000000301', price: 8, notes: 'Prescription required. Take with meals.' },
  { id: 31, brand: 'Diamicron MR', generic: 'Gliclazide', ingredient: 'Gliclazide MR 60 mg', category: 'Diabetes', uses: 'Type 2 diabetes', rx: true, mercury: true, barcode: '4800000000318', price: 22, notes: 'Prescription required. Risk of low blood sugar.' },
  { id: 32, brand: 'Januvia', generic: 'Sitagliptin', ingredient: 'Sitagliptin 100 mg', category: 'Diabetes', uses: 'Type 2 diabetes', rx: true, mercury: false, barcode: '4800000000325', price: 90, notes: 'Prescription required.' },

  // ---- Others ----
  { id: 33, brand: 'Gaviscon', generic: 'Alginate + Antacid', ingredient: 'Sodium alginate / Sodium bicarbonate / Calcium carbonate', category: 'Others', uses: 'Heartburn, acid reflux', rx: false, mercury: true, barcode: '4800000000332', price: 15, notes: 'Take after meals and at bedtime.' },
  { id: 34, brand: 'Kremil-S', generic: 'Aluminum hydroxide + Magnesium hydroxide + Simethicone', ingredient: 'Antacid + Simethicone', category: 'Others', uses: 'Hyperacidity, bloating, gas', rx: false, mercury: true, barcode: '4800000000349', price: 7, notes: 'Chew tablet thoroughly.' },
  { id: 35, brand: 'Imodium', generic: 'Loperamide', ingredient: 'Loperamide 2 mg', category: 'Others', uses: 'Acute diarrhea', rx: false, mercury: true, barcode: '4800000000356', price: 17, notes: 'Not for children under 12 or bloody diarrhea. Refer to pharmacist.' },
  { id: 36, brand: 'Diatabs', generic: 'Loperamide', ingredient: 'Loperamide 2 mg', category: 'Others', uses: 'Acute diarrhea', rx: false, mercury: true, barcode: '4800000000363', price: 12, notes: 'Keep hydrated. See a doctor if symptoms persist.' },
  { id: 37, brand: 'Omeprazole (Losec)', generic: 'Omeprazole', ingredient: 'Omeprazole 20 mg', category: 'Others', uses: 'Acid reflux, ulcers', rx: true, mercury: true, barcode: '4800000000370', price: 16, notes: 'Prescription required for most strengths. Take before meals.' },
  { id: 38, brand: 'Betadine', generic: 'Povidone-Iodine', ingredient: 'Povidone-iodine 10%', category: 'Others', uses: 'Antiseptic for wounds and cuts', rx: false, mercury: true, barcode: '4800000000387', price: 55, notes: 'External use only.' },
  { id: 39, brand: 'Salonpas', generic: 'Methyl salicylate + Menthol', ingredient: 'Methyl salicylate / L-menthol / Camphor', category: 'Pain Relievers', uses: 'Muscle and joint pain patch', rx: false, mercury: true, barcode: '4800000000394', price: 12, notes: 'External use only. Do not apply to broken skin.' },
  { id: 40, brand: 'Oral Rehydration Salts (Hydrite)', generic: 'Oral Rehydration Salts', ingredient: 'Sodium, potassium, glucose, citrate', category: 'Others', uses: 'Dehydration from diarrhea/vomiting', rx: false, mercury: true, barcode: '4800000000400', price: 15, notes: 'Dissolve exactly as directed on the label.' },
]
