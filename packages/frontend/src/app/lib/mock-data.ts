// MediChain AI - Mock Data & Types

export interface Patient {
  id: string;
  name: string;
  walletAddress: string;
  avatar?: string;
  dateOfBirth: string;
  bloodGroup: string;
  allergies: string[];
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  walletAddress: string;
  avatar?: string;
  licenseNo: string;
}

export interface MedicalRecord {
  id: string;
  type: 'lab_report' | 'prescription' | 'visit_note' | 'imaging' | 'vaccination' | 'discharge';
  title: string;
  date: string;
  author: string;
  authorRole: 'doctor' | 'lab' | 'hospital';
  verificationStatus: 'verified' | 'pending' | 'tampered';
  ipfsCid: string;
  txSignature: string;
  slot: number;
  sha256Hash: string;
  tags: string[];
  encrypted: boolean;
  versions?: RecordVersion[];
}

export interface RecordVersion {
  version: number;
  date: string;
  txSignature: string;
  ipfsCid: string;
  label: string;
}

export interface AccessRequest {
  id: string;
  doctorName: string;
  doctorSpecialization: string;
  doctorWallet: string;
  reason: string;
  fieldsRequested: string[];
  duration: string;
  status: 'pending' | 'granted' | 'revoked' | 'expired';
  timestamp: string;
  pdaAddress: string;
  scopes?: string[];
  previousTxHash?: string;
}

export interface Prescription {
  id: string;
  prescriptionId: string;
  doctorName: string;
  patientName: string;
  date: string;
  diagnosis: string;
  medications: Medication[];
  status: 'draft' | 'active' | 'dispensed' | 'expired';
  txSignature: string;
  pdaAddress: string;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  sideEffects: string[];
}

export interface AuditEntry {
  id: string;
  action: string;
  actor: string;
  actorRole: 'patient' | 'doctor' | 'system' | 'emergency';
  timestamp: string;
  txSignature: string;
  details: string;
  slot: number;
}

export interface Appointment {
  id: string;
  doctorName: string;
  doctorSpecialization: string;
  patientName: string;
  date: string;
  time: string;
  status: 'requested' | 'approved' | 'active' | 'completed' | 'cancelled';
  visitType: 'in-person' | 'telemedicine';
}

export interface AIInsight {
  id: string;
  title: string;
  summary: string;
  confidence: number;
  modelVersion: string;
  topFeatures: string[];
  shortExplain: string;
  detailedExplain: string;
  timestamp: string;
}

export interface DrugInteraction {
  drug1: string;
  drug2: string;
  severity: 'none' | 'mild' | 'moderate' | 'severe';
  description: string;
}

export interface ICD10Condition {
  code: string;
  name: string;
  confidence: number;
  explanation: string;
}

// Doctor-facing patient record
export interface DoctorPatient {
  id: string;
  name: string;
  walletAddress: string;
  age: number;
  bloodGroup: string;
  primaryCondition: string;
  consentStatus: 'active' | 'expired' | 'pending' | 'none';
  consentExpiry?: string;          // ISO string
  consentScopes?: string[];
  lastVisit?: string;
  recordCount: number;
  urgencyFlag: 'routine' | 'follow-up' | 'urgent';
  todaySlot?: string;              // "10:00 AM"
  visitType?: 'in-person' | 'telemedicine';
}

export interface DoctorNote {
  id: string;
  patientName: string;
  patientId: string;
  type: 'visit_note' | 'prescription' | 'referral';
  title: string;
  date: string;
  status: 'draft' | 'published';
  txSignature?: string;
  ipfsCid?: string;
}

// Dummy TX Signatures
export const MOCK_TX = {
  sig1: '5Tz9fRbKn8vYkJp2m3LqNfS7wXtgD6hA4zRcE1Mv9aBpC2dFgH3jKlMn5QrStUv',
  sig2: '3xYz7wVuTsRqPo4nMlKjIhGfEdCbA9z8y7x6w5v4u3t2s1r0qponmlkjihgfedcb',
  sig3: '7aB3cD4eF5gH6iJ7kL8mN9oP0qR1sT2uV3wX4yZ5aB6cD7eF8gH9iJ0kL1mN2oP',
  sig4: '2pQ3rS4tU5vW6xY7zA8bC9dE0fG1hI2jK3lM4nO5pQ6rS7tU8vW9xY0zA1bC2dE',
};

export const MOCK_PDA = {
  pda1: 'HzJ9qK8rL2mN3oP4qR5sT6uV7wX8yZ9aB0cD1eF2gH',
  pda2: 'FgH3iJ4kL5mN6oP7qR8sT9uV0wX1yZ2aB3cD4eF5gH',
  pda3: 'DcB1aZ0yX9wV8uT7sR6qP5oN4mL3kJ2iH1gF0eD9cB',
};

export const MOCK_CID = 'QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco';

export const mockPatient: Patient = {
  id: 'p-001',
  name: 'Arjun Verma',
  walletAddress: '7vK8fGn4pLm2qRs9tUwX3zAb5cDe6Hj7kLmN3p',
  dateOfBirth: '1992-03-15',
  bloodGroup: 'B+',
  allergies: ['Penicillin', 'Sulfa drugs'],
};

export const mockDoctors: Doctor[] = [
  {
    id: 'd-001',
    name: 'Dr. Priya Mehta',
    specialization: 'General Medicine',
    walletAddress: '4xY2nBq8sLm3rPt5vWz7aHc0dFg1jKl2mNo3pQrS',
    licenseNo: 'MCI-2018-0451',
  },
  {
    id: 'd-002',
    name: 'Dr. Rajesh Gupta',
    specialization: 'Cardiology',
    walletAddress: '9pL5kHj2mNq4rSt6uVw8xYz0aBcDeFgHiJkLm2w',
    licenseNo: 'MCI-2015-0832',
  },
];

export const mockRecords: MedicalRecord[] = [
  {
    id: 'r-001',
    type: 'lab_report',
    title: 'Complete Blood Count (CBC)',
    date: '2026-02-15',
    author: 'PathLab Central',
    authorRole: 'lab',
    verificationStatus: 'verified',
    ipfsCid: 'QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco',
    txSignature: MOCK_TX.sig1,
    slot: 298453221,
    sha256Hash: 'a3f8c1d2e4b5a6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1',
    tags: ['blood', 'routine'],
    encrypted: true,
    versions: [
      { version: 2, date: '2026-02-15', txSignature: MOCK_TX.sig1, ipfsCid: 'QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco', label: 'Current' },
      { version: 1, date: '2026-02-14', txSignature: MOCK_TX.sig3, ipfsCid: 'QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P4pTYR1kZG8m', label: 'Initial upload' },
    ],
  },
  {
    id: 'r-002',
    type: 'prescription',
    title: 'Prescription - Hypertension Management',
    date: '2026-02-10',
    author: 'Dr. Rajesh Gupta',
    authorRole: 'doctor',
    verificationStatus: 'verified',
    ipfsCid: 'QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG',
    txSignature: MOCK_TX.sig2,
    slot: 298421105,
    sha256Hash: 'b4g9d2e5c6a7b8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3',
    tags: ['cardiology', 'medication'],
    encrypted: true,
    versions: [
      { version: 1, date: '2026-02-10', txSignature: MOCK_TX.sig2, ipfsCid: 'QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG', label: 'Current' },
    ],
  },
  {
    id: 'r-003',
    type: 'visit_note',
    title: 'Follow-up Consultation - General Checkup',
    date: '2026-01-28',
    author: 'Dr. Priya Mehta',
    authorRole: 'doctor',
    verificationStatus: 'verified',
    ipfsCid: 'QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P4pTYR1kZG8m',
    txSignature: MOCK_TX.sig3,
    slot: 298102339,
    sha256Hash: 'c5h0e3f6d7b8c9e0f1a2b3c4d5e6f7g8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4',
    tags: ['general', 'follow-up'],
    encrypted: true,
    versions: [
      { version: 1, date: '2026-01-28', txSignature: MOCK_TX.sig3, ipfsCid: 'QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P4pTYR1kZG8m', label: 'Current' },
    ],
  },
  {
    id: 'r-004',
    type: 'imaging',
    title: 'Chest X-Ray',
    date: '2026-01-15',
    author: 'City Hospital Radiology',
    authorRole: 'hospital',
    verificationStatus: 'pending',
    ipfsCid: 'QmUvq76rHFfR5GEz8vR4V7xWjHRag5L3S97XkwBGphgpQV',
    txSignature: MOCK_TX.sig4,
    slot: 297885412,
    sha256Hash: 'd6i1f4g7e8c9d0f1a2b3c4d5e6f7g8h9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5',
    tags: ['radiology', 'chest'],
    encrypted: true,
    versions: [
      { version: 1, date: '2026-01-15', txSignature: MOCK_TX.sig4, ipfsCid: 'QmUvq76rHFfR5GEz8vR4V7xWjHRag5L3S97XkwBGphgpQV', label: 'Pending verification' },
    ],
  },
  {
    id: 'r-005',
    type: 'vaccination',
    title: 'COVID-19 Booster (Covaxin)',
    date: '2025-12-20',
    author: 'PHC District Center',
    authorRole: 'hospital',
    verificationStatus: 'verified',
    ipfsCid: 'QmWATWQ7fVPP2EFGu71UkfnqhYXDYH566qy47CnJDgvs8u',
    txSignature: MOCK_TX.sig1,
    slot: 296752108,
    sha256Hash: 'e7j2g5h8f9d0e1a2b3c4d5e6f7g8h9i0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6',
    tags: ['vaccine', 'covid'],
    encrypted: false,
    versions: [
      { version: 1, date: '2025-12-20', txSignature: MOCK_TX.sig1, ipfsCid: 'QmWATWQ7fVPP2EFGu71UkfnqhYXDYH566qy47CnJDgvs8u', label: 'Current' },
    ],
  },
];

export const mockAccessRequests: AccessRequest[] = [
  {
    id: 'ar-001',
    doctorName: 'Dr. Priya Mehta',
    doctorSpecialization: 'General Medicine',
    doctorWallet: '4xY2...hG7k',
    reason: 'Follow-up appointment for general health checkup',
    fieldsRequested: ['Lab Reports', 'Prescriptions', 'Visit Notes'],
    duration: '72 hours',
    status: 'pending',
    timestamp: '2026-02-19T09:30:00Z',
    pdaAddress: MOCK_PDA.pda1,
    scopes: ['read'],
    previousTxHash: MOCK_TX.sig3,
  },
  {
    id: 'ar-002',
    doctorName: 'Dr. Rajesh Gupta',
    doctorSpecialization: 'Cardiology',
    doctorWallet: '9pL5...rT2w',
    reason: 'Cardiac assessment and ECG review',
    fieldsRequested: ['Lab Reports', 'Imaging', 'Prescriptions', 'Visit Notes'],
    duration: '48 hours',
    status: 'granted',
    timestamp: '2026-02-18T14:15:00Z',
    pdaAddress: MOCK_PDA.pda2,
    scopes: ['read', 'download'],
    previousTxHash: MOCK_TX.sig2,
  },
];

export const mockAuditEntries: AuditEntry[] = [
  {
    id: 'a-001',
    action: 'ACCESS_GRANTED',
    actor: 'Arjun Verma (Patient)',
    actorRole: 'patient',
    timestamp: '2026-02-18T14:15:00Z',
    txSignature: MOCK_TX.sig1,
    details: 'Granted read access to Dr. Rajesh Gupta for 48 hours',
    slot: 298453221,
  },
  {
    id: 'a-002',
    action: 'RECORD_CREATED',
    actor: 'Dr. Priya Mehta',
    actorRole: 'doctor',
    timestamp: '2026-02-15T10:30:00Z',
    txSignature: MOCK_TX.sig2,
    details: 'New lab report hash registered: CBC results',
    slot: 298421105,
  },
  {
    id: 'a-003',
    action: 'PRESCRIPTION_ISSUED',
    actor: 'Dr. Rajesh Gupta',
    actorRole: 'doctor',
    timestamp: '2026-02-10T16:45:00Z',
    txSignature: MOCK_TX.sig3,
    details: 'Prescription created for Hypertension Management',
    slot: 298102339,
  },
  {
    id: 'a-004',
    action: 'ACCESS_REVOKED',
    actor: 'Arjun Verma (Patient)',
    actorRole: 'patient',
    timestamp: '2026-02-08T09:20:00Z',
    txSignature: MOCK_TX.sig4,
    details: 'Revoked access for Dr. Sanjay Kumar',
    slot: 297885412,
  },
  {
    id: 'a-005',
    action: 'EMERGENCY_ACCESS',
    actor: 'ER - City Hospital',
    actorRole: 'emergency',
    timestamp: '2026-01-25T03:15:00Z',
    txSignature: MOCK_TX.sig1,
    details: 'Emergency break-glass access by ER staff. Critical fields viewed.',
    slot: 297102558,
  },
];

export const mockAppointments: Appointment[] = [
  {
    id: 'apt-001',
    doctorName: 'Dr. Priya Mehta',
    doctorSpecialization: 'General Medicine',
    patientName: 'Arjun Verma',
    date: '2026-02-20',
    time: '10:00 AM',
    status: 'approved',
    visitType: 'in-person',
  },
  {
    id: 'apt-002',
    doctorName: 'Dr. Rajesh Gupta',
    doctorSpecialization: 'Cardiology',
    patientName: 'Arjun Verma',
    date: '2026-02-22',
    time: '2:30 PM',
    status: 'requested',
    visitType: 'telemedicine',
  },
  {
    id: 'apt-003',
    doctorName: 'Dr. Priya Mehta',
    doctorSpecialization: 'General Medicine',
    patientName: 'Arjun Verma',
    date: '2026-02-15',
    time: '11:00 AM',
    status: 'completed',
    visitType: 'in-person',
  },
];

export const mockPrescription: Prescription = {
  id: 'rx-001',
  prescriptionId: 'RX-2026-0215-0451',
  doctorName: 'Dr. Rajesh Gupta',
  patientName: 'Arjun Verma',
  date: '2026-02-10',
  diagnosis: 'Essential Hypertension (I10)',
  medications: [
    {
      name: 'Amlodipine',
      dosage: '5mg',
      frequency: 'Once daily (morning)',
      duration: '30 days',
      sideEffects: ['Dizziness', 'Swelling of ankles', 'Flushing'],
    },
    {
      name: 'Telmisartan',
      dosage: '40mg',
      frequency: 'Once daily (evening)',
      duration: '30 days',
      sideEffects: ['Headache', 'Upper respiratory infection'],
    },
  ],
  status: 'active',
  txSignature: MOCK_TX.sig2,
  pdaAddress: MOCK_PDA.pda2,
};

export const mockAIInsights: AIInsight[] = [
  {
    id: 'ai-001',
    title: 'Blood Pressure Trend Analysis',
    summary: 'Your systolic BP has shown a gradual decrease over the last 3 months (avg 142 -> 128 mmHg). Current medication appears effective.',
    confidence: 92,
    modelVersion: 'MediChain-LLM v2.4.1',
    topFeatures: ['BP readings trend', 'Medication adherence', 'Visit frequency'],
    shortExplain: 'Based on 12 BP readings across 3 months showing consistent downward trend correlating with medication start date.',
    detailedExplain: 'Analysis of longitudinal blood pressure data indicates a statistically significant reduction (p<0.01) in systolic readings from an average of 142mmHg to 128mmHg over a 90-day period. The temporal correlation with Amlodipine 5mg initiation (Feb 10, 2026) suggests medication efficacy. Diastolic pressure has remained stable (78-82mmHg range). Recommend continued monitoring.',
    timestamp: '2026-02-19T08:00:00Z',
  },
  {
    id: 'ai-002',
    title: 'Medication Interaction Alert',
    summary: 'No significant interactions detected between your current medications. Amlodipine + Telmisartan is a recognized combination.',
    confidence: 98,
    modelVersion: 'MediChain-LLM v2.4.1',
    topFeatures: ['Drug-drug interaction DB', 'Current prescriptions', 'Known allergies'],
    shortExplain: 'Cross-referenced current medications against DrugBank and your allergy profile.',
    detailedExplain: 'Current medications (Amlodipine 5mg, Telmisartan 40mg) have been evaluated against the DrugBank interaction database. This combination is a well-established therapeutic approach for hypertension management. No contraindications with documented allergies (Penicillin, Sulfa drugs). Recommended to avoid grapefruit juice with Amlodipine.',
    timestamp: '2026-02-19T08:00:00Z',
  },
];

export const PERMISSION_TEMPLATES = [
  { id: 'tpl-readonly', name: 'Read Only', icon: 'Eye', description: 'View records without downloading', color: 'blue', scopes: ['read'] },
  { id: 'tpl-readdownload', name: 'Read + Download', icon: 'Download', description: 'View and download encrypted copies', color: 'teal', scopes: ['read', 'download'] },
  { id: 'tpl-emergency', name: 'Emergency Only', icon: 'AlertTriangle', description: 'Limited critical fields for emergencies', color: 'red', scopes: ['emergency'] },
  { id: 'tpl-writelimited', name: 'Write Limited', icon: 'Edit3', description: 'Doctor notes only - no modification of existing records', color: 'amber', scopes: ['read', 'write-notes'] },
] as const;

export const DRUG_INTERACTIONS: DrugInteraction[] = [
  { drug1: 'Amlodipine', drug2: 'Simvastatin', severity: 'moderate', description: 'Amlodipine may increase Simvastatin levels. Consider dose adjustment.' },
  { drug1: 'Telmisartan', drug2: 'Potassium supplements', severity: 'moderate', description: 'Risk of hyperkalemia when combined with potassium-sparing agents.' },
  { drug1: 'Metformin', drug2: 'Alcohol', severity: 'severe', description: 'Increased risk of lactic acidosis. Avoid excessive alcohol.' },
  { drug1: 'Warfarin', drug2: 'Aspirin', severity: 'severe', description: 'Significantly increased bleeding risk. Requires close monitoring.' },
  { drug1: 'Amlodipine', drug2: 'Telmisartan', severity: 'none', description: 'Well-established therapeutic combination for hypertension.' },
];

export const MOCK_ICD10_CONDITIONS: ICD10Condition[] = [
  { code: 'I20.0', name: 'Unstable Angina', confidence: 65, explanation: 'Chest pain pattern with exertion correlation and age-risk profile suggests possible anginal syndrome.' },
  { code: 'R07.9', name: 'Chest Pain, Unspecified', confidence: 22, explanation: 'Non-specific chest pain when other causes are not yet ruled out.' },
  { code: 'M94.0', name: 'Costochondritis', confidence: 18, explanation: 'Musculoskeletal chest wall inflammation can mimic cardiac pain.' },
  { code: 'K21.0', name: 'GERD with Esophagitis', confidence: 12, explanation: 'Gastroesophageal reflux can present as retrosternal chest pain.' },
  { code: 'F41.0', name: 'Panic Disorder', confidence: 8, explanation: 'Anxiety-related chest tightness is a common differential for episodic chest pain.' },
];

export const HOSPITAL_APIS = [
  { id: 'h-001', name: 'AIIMS Delhi', endpoint: 'api.aiims.ndhm.gov.in', status: 'available' },
  { id: 'h-002', name: 'Apollo Hospitals', endpoint: 'api.apollo.health', status: 'available' },
  { id: 'h-003', name: 'Fortis Healthcare', endpoint: 'api.fortis.ndhm.gov.in', status: 'maintenance' },
  { id: 'h-004', name: 'Max Healthcare', endpoint: 'api.maxhealth.ndhm.gov.in', status: 'available' },
];

// Localizable strings
export const strings = {
  en: {
    appName: 'MediChain AI',
    tagline: 'Patient-Sovereign Medical Records on Solana',
    consentMessage: (doctorName: string, fields: string[], duration: string) =>
      `${doctorName} is requesting access to view your ${fields.join(', ')} for the next ${duration}. This action will create an on-chain permission record. You can revoke anytime; revocations are recorded publicly.`,
    revokeMessage: 'Access revoked. Doctor can no longer view your records. This event is recorded on-chain.',
    publishMessage: 'This will save an encrypted copy to IPFS and register a tamper-proof hash on Solana. Proceed?',
    viewDetails: 'View details',
    grantAccess: 'Grant Access',
    revokeAccess: 'Revoke Access',
    signWithWallet: 'Sign with Wallet',
    connectWallet: 'Connect Wallet',
    dashboard: 'Dashboard',
    records: 'Records',
    permissions: 'Permissions',
    appointments: 'Appointments',
    prescriptions: 'Prescriptions',
    auditLog: 'Audit Log',
    settings: 'Settings',
    emergency: 'Emergency QR',
    aiInsights: 'AI Insights',
  },
  hi: {
    appName: 'MediChain AI',
    tagline: '\u0938\u094b\u0932\u093e\u0928\u093e \u092a\u0930 \u0930\u094b\u0917\u0940-\u0938\u0902\u092a\u094d\u0930\u092d\u0941 \u091a\u093f\u0915\u093f\u0924\u094d\u0938\u093e \u0930\u093f\u0915\u0949\u0930\u094d\u0921',
    consentMessage: (doctorName: string, fields: string[], duration: string) =>
      `${doctorName} \u0905\u0917\u0932\u0947 ${duration} \u0915\u0947 \u0932\u093f\u090f \u0906\u092a\u0915\u0947 ${fields.join(', ')} \u0926\u0947\u0916\u0928\u0947 \u0915\u0940 \u092a\u0939\u0941\u0901\u091a \u0915\u093e \u0905\u0928\u0941\u0930\u094b\u0927 \u0915\u0930 \u0930\u0939\u0947 \u0939\u0948\u0902\u0964`,
    revokeMessage: '\u092a\u0939\u0941\u0901\u091a \u0930\u0926\u094d\u0926 \u0915\u0940 \u0917\u0908\u0964 \u0921\u0949\u0915\u094d\u091f\u0930 \u0905\u092c \u0906\u092a\u0915\u0947 \u0930\u093f\u0915\u0949\u0930\u094d\u0921 \u0928\u0939\u0940\u0902 \u0926\u0947\u0916 \u0938\u0915\u0924\u0947\u0964',
    publishMessage: '\u092f\u0939 IPFS \u092a\u0930 \u090f\u0915 \u090f\u0928\u094d\u0915\u094d\u0930\u093f\u092a\u094d\u091f\u0947\u0921 \u0915\u0949\u092a\u0940 \u0938\u0939\u0947\u091c\u0947\u0917\u093e \u0914\u0930 \u0938\u094b\u0932\u093e\u0928\u093e \u092a\u0930 \u090f\u0915 \u091f\u0948\u0902\u092a\u0930-\u092a\u094d\u0930\u0942\u092b \u0939\u0948\u0936 \u092a\u0902\u091c\u0940\u0915\u0943\u0924 \u0915\u0930\u0947\u0917\u093e\u0964',
    viewDetails: '\u0935\u093f\u0935\u0930\u0923 \u0926\u0947\u0916\u0947\u0902',
    grantAccess: '\u092a\u0939\u0941\u0901\u091a \u092a\u094d\u0930\u0926\u093e\u0928 \u0915\u0930\u0947\u0902',
    revokeAccess: '\u092a\u0939\u0941\u0901\u091a \u0930\u0926\u094d\u0926 \u0915\u0930\u0947\u0902',
    signWithWallet: '\u0935\u0949\u0932\u0947\u091f \u0938\u0947 \u0938\u093e\u0907\u0928 \u0915\u0930\u0947\u0902',
    connectWallet: '\u0935\u0949\u0932\u0947\u091f \u0915\u0928\u0947\u0915\u094d\u091f \u0915\u0930\u0947\u0902',
    dashboard: '\u0921\u0948\u0936\u092c\u094b\u0930\u094d\u0921',
    records: '\u0930\u093f\u0915\u0949\u0930\u094d\u0921',
    permissions: '\u0905\u0928\u0941\u092e\u0924\u093f\u092f\u093e\u0901',
    appointments: '\u0905\u092a\u0949\u0907\u0902\u091f\u092e\u0947\u0902\u091f',
    prescriptions: '\u092a\u094d\u0930\u093f\u0938\u094d\u0915\u094d\u0930\u093f\u092a\u094d\u0936\u0928',
    auditLog: '\u0911\u0921\u093f\u091f \u0932\u0949\u0917',
    settings: '\u0938\u0947\u091f\u093f\u0902\u0917\u094d\u0938',
    emergency: '\u0906\u092a\u093e\u0924\u0915\u093e\u0932\u0940\u0928 QR',
    aiInsights: 'AI \u0905\u0902\u0924\u0930\u094d\u0926\u0943\u0937\u094d\u091f\u093f',
  },
};

export const mockDoctorPatients: DoctorPatient[] = [
  {
    id: 'dp-001',
    name: 'Arjun Verma',
    walletAddress: '7vK8...mN3p',
    age: 34,
    bloodGroup: 'B+',
    primaryCondition: 'Essential Hypertension (I10)',
    consentStatus: 'active',
    consentExpiry: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
    consentScopes: ['read', 'download'],
    lastVisit: '2026-02-15',
    recordCount: 24,
    urgencyFlag: 'follow-up',
    todaySlot: '10:00 AM',
    visitType: 'in-person',
  },
  {
    id: 'dp-002',
    name: 'Sunita Sharma',
    walletAddress: '3mP9...xK2q',
    age: 52,
    bloodGroup: 'O+',
    primaryCondition: 'Type 2 Diabetes (E11)',
    consentStatus: 'active',
    consentExpiry: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
    consentScopes: ['read'],
    lastVisit: '2026-02-10',
    recordCount: 31,
    urgencyFlag: 'urgent',
    todaySlot: '11:30 AM',
    visitType: 'telemedicine',
  },
  {
    id: 'dp-003',
    name: 'Ravi Kumar',
    walletAddress: '5tL2...nB8w',
    age: 28,
    bloodGroup: 'A-',
    primaryCondition: 'Acute Bronchitis (J20)',
    consentStatus: 'pending',
    lastVisit: undefined,
    recordCount: 0,
    urgencyFlag: 'routine',
    todaySlot: '9:00 AM',
    visitType: 'in-person',
  },
  {
    id: 'dp-004',
    name: 'Meera Patel',
    walletAddress: '8kN5...rD1z',
    age: 45,
    bloodGroup: 'AB+',
    primaryCondition: 'Hypothyroidism (E03.9)',
    consentStatus: 'expired',
    consentExpiry: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    lastVisit: '2026-01-30',
    recordCount: 12,
    urgencyFlag: 'follow-up',
    todaySlot: '2:00 PM',
    visitType: 'in-person',
  },
  {
    id: 'dp-005',
    name: 'Deepak Singh',
    walletAddress: '2hQ7...jC4v',
    age: 61,
    bloodGroup: 'B-',
    primaryCondition: 'Post-op Cardiac (Z96.1)',
    consentStatus: 'active',
    consentExpiry: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    consentScopes: ['read', 'download', 'write-notes'],
    lastVisit: '2026-02-12',
    recordCount: 47,
    urgencyFlag: 'urgent',
    todaySlot: '3:30 PM',
    visitType: 'telemedicine',
  },
  {
    id: 'dp-006',
    name: 'Lakshmi Nair',
    walletAddress: '6wR3...eM9s',
    age: 38,
    bloodGroup: 'O-',
    primaryCondition: 'Migraine (G43)',
    consentStatus: 'active',
    consentExpiry: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    consentScopes: ['read'],
    lastVisit: '2026-02-05',
    recordCount: 8,
    urgencyFlag: 'routine',
    todaySlot: undefined,
    visitType: undefined,
  },
];

export const mockDoctorNotes: DoctorNote[] = [
  {
    id: 'dn-001',
    patientName: 'Arjun Verma',
    patientId: 'dp-001',
    type: 'visit_note',
    title: 'Follow-up: Hypertension Management',
    date: '2026-02-15',
    status: 'published',
    txSignature: MOCK_TX.sig1,
    ipfsCid: MOCK_CID,
  },
  {
    id: 'dn-002',
    patientName: 'Sunita Sharma',
    patientId: 'dp-002',
    type: 'prescription',
    title: 'Metformin Dosage Adjustment',
    date: '2026-02-10',
    status: 'published',
    txSignature: MOCK_TX.sig2,
    ipfsCid: MOCK_CID,
  },
  {
    id: 'dn-003',
    patientName: 'Deepak Singh',
    patientId: 'dp-005',
    type: 'visit_note',
    title: 'Post-op Review: Cardiac Valve',
    date: '2026-02-12',
    status: 'draft',
  },
  {
    id: 'dn-004',
    patientName: 'Meera Patel',
    patientId: 'dp-004',
    type: 'referral',
    title: 'Endocrinology Referral',
    date: '2026-01-30',
    status: 'published',
    txSignature: MOCK_TX.sig3,
    ipfsCid: MOCK_CID,
  },
];