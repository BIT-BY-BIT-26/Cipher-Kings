// ─── Medical Domain Types ────────────────────────────────────────────────────
// Mirror the Prisma schema for frontend consumption

export type RecordType =
  | 'LAB_REPORT'
  | 'PRESCRIPTION'
  | 'VISIT_NOTE'
  | 'IMAGING'
  | 'VACCINATION'
  | 'DISCHARGE';
export type VerificationStatus = 'VERIFIED' | 'PENDING' | 'TAMPERED';
export type AuthorRole = 'DOCTOR' | 'LAB' | 'HOSPITAL';
export type ConsentStatus = 'PENDING' | 'ACTIVE' | 'REVOKED' | 'EXPIRED';
export type PrescriptionStatus = 'DRAFT' | 'ACTIVE' | 'DISPENSED' | 'EXPIRED';
export type AppointmentStatus = 'REQUESTED' | 'APPROVED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
export type VisitType = 'IN_PERSON' | 'TELEMEDICINE';
export type AuditAction =
  | 'ACCESS_GRANTED'
  | 'ACCESS_REVOKED'
  | 'RECORD_CREATED'
  | 'RECORD_UPDATED'
  | 'PRESCRIPTION_ISSUED'
  | 'PRESCRIPTION_DISPENSED'
  | 'EMERGENCY_ACCESS'
  | 'LOGIN'
  | 'LOGOUT'
  | 'SETTINGS_CHANGED';
export type ActorRole = 'PATIENT' | 'DOCTOR' | 'SYSTEM' | 'EMERGENCY';
export type UrgencyFlag = 'ROUTINE' | 'FOLLOW_UP' | 'URGENT';
export type DoctorNoteType = 'VISIT_NOTE' | 'PRESCRIPTION' | 'REFERRAL';
export type DoctorNoteStatus = 'DRAFT' | 'PUBLISHED';

// ─── Entity Interfaces ──────────────────────────────────────────────────────

export interface PatientProfile {
  id: string;
  userId: string;
  name: string;
  walletAddress: string | null;
  avatar: string | null;
  dateOfBirth: string;
  bloodGroup: string;
  allergies: string[];
}

export interface DoctorProfile {
  id: string;
  userId: string;
  name: string;
  specialization: string;
  walletAddress: string | null;
  avatar: string | null;
  licenseNo: string;
}

export interface RecordVersion {
  id: string;
  version: number;
  date: string;
  txSignature: string;
  ipfsCid: string;
  label: string;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  type: RecordType;
  title: string;
  date: string;
  author: string;
  authorRole: AuthorRole;
  verificationStatus: VerificationStatus;
  ipfsCid: string;
  txSignature: string;
  slot: number;
  sha256Hash: string;
  tags: string[];
  encrypted: boolean;
  versions: RecordVersion[];
  createdAt: string;
}

export interface CreateMedicalRecordRequest {
  type: RecordType;
  title: string;
  date: string;
  author: string;
  authorRole: AuthorRole;
  ipfsCid: string;
  txSignature: string;
  slot: number;
  sha256Hash: string;
  tags: string[];
  encrypted?: boolean;
}

export interface AccessRequest {
  id: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization: string;
  doctorWallet: string;
  reason: string;
  fieldsRequested: string[];
  duration: string;
  status: ConsentStatus;
  scopes: string[];
  pdaAddress: string | null;
  previousTxHash: string | null;
  createdAt: string;
}

export interface CreateAccessRequestPayload {
  patientId: string;
  reason: string;
  fieldsRequested: string[];
  duration: string;
  scopes?: string[];
}

export interface UpdateAccessRequestPayload {
  status: ConsentStatus;
  pdaAddress?: string;
  previousTxHash?: string;
}

export interface Medication {
  id?: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  sideEffects: string[];
}

export interface PrescriptionRecord {
  id: string;
  prescriptionId: string;
  doctorId: string;
  doctorName: string;
  patientId: string;
  patientName: string;
  date: string;
  diagnosis: string;
  medications: Medication[];
  status: PrescriptionStatus;
  txSignature: string | null;
  pdaAddress: string | null;
  createdAt: string;
}

export interface CreatePrescriptionRequest {
  patientId: string;
  date: string;
  diagnosis: string;
  medications: Omit<Medication, 'id'>[];
  status?: PrescriptionStatus;
  txSignature?: string;
  pdaAddress?: string;
}

export interface AppointmentRecord {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization: string;
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  visitType: VisitType;
  createdAt: string;
}

export interface CreateAppointmentRequest {
  doctorId: string;
  date: string;
  time: string;
  visitType?: VisitType;
}

export interface UpdateAppointmentRequest {
  status?: AppointmentStatus;
  date?: string;
  time?: string;
  visitType?: VisitType;
}

export interface AuditEntry {
  id: string;
  action: AuditAction;
  actor: string;
  actorRole: ActorRole;
  txSignature: string | null;
  details: string;
  slot: number | null;
  createdAt: string;
}

export interface EmergencyAccessRecord {
  id: string;
  patientId: string;
  qrToken: string;
  isActive: boolean;
  accessedBy: string | null;
  txSignature: string | null;
  createdAt: string;
  expiresAt: string;
}

export interface AIInsightRecord {
  id: string;
  patientId: string;
  title: string;
  summary: string;
  confidence: number;
  modelVersion: string;
  topFeatures: string[];
  shortExplain: string;
  detailedExplain: string;
  createdAt: string;
}

export interface DoctorPatientRecord {
  id: string;
  doctorId: string;
  patientId: string;
  patientName: string;
  walletAddress: string;
  age: number;
  bloodGroup: string;
  primaryCondition: string | null;
  consentStatus: ConsentStatus;
  consentExpiry: string | null;
  consentScopes: string[];
  lastVisit: string | null;
  recordCount: number;
  urgencyFlag: UrgencyFlag;
  todaySlot: string | null;
  visitType: VisitType | null;
}

export interface DoctorNoteRecord {
  id: string;
  doctorId: string;
  patientId: string;
  patientName: string;
  type: DoctorNoteType;
  title: string;
  date: string;
  status: DoctorNoteStatus;
  content: string | null;
  txSignature: string | null;
  ipfsCid: string | null;
  createdAt: string;
}

export interface CreateDoctorNoteRequest {
  patientId: string;
  type: DoctorNoteType;
  title: string;
  date: string;
  content?: string;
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

// ─── Dashboard Stats ─────────────────────────────────────────────────────────

export interface PatientDashboardStats {
  totalRecords: number;
  activeConsents: number;
  upcomingAppointments: number;
  aiInsightsCount: number;
}

export interface DoctorDashboardStats {
  totalPatients: number;
  todaysAppointments: number;
  pendingConsents: number;
  draftNotes: number;
}

export interface AdminDashboardStats {
  totalUsers: number;
  totalPatients: number;
  totalDoctors: number;
  totalRecords: number;
  totalAppointments: number;
  totalPrescriptions: number;
}
