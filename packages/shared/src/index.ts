// ─── API ─────────────────────────────────────────────────────────────────────
export type { ApiResponse, ApiError, PaginationMeta, PaginationParams } from './types/api.js';

// ─── Auth ─────────────────────────────────────────────────────────────────────
export type {
  JwtPayload,
  TokenPair,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from './types/auth.js';

// ─── User ─────────────────────────────────────────────────────────────────────
export type { User, UserPublic, UpdateUserRequest, UserRole } from './types/user.js';

// ─── Medical ──────────────────────────────────────────────────────────────────
export type {
  RecordType,
  VerificationStatus,
  AuthorRole,
  ConsentStatus,
  PrescriptionStatus,
  AppointmentStatus,
  VisitType,
  AuditAction,
  ActorRole,
  UrgencyFlag,
  DoctorNoteType,
  DoctorNoteStatus,
  PatientProfile,
  DoctorProfile,
  RecordVersion,
  MedicalRecord,
  CreateMedicalRecordRequest,
  AccessRequest,
  CreateAccessRequestPayload,
  UpdateAccessRequestPayload,
  Medication,
  PrescriptionRecord,
  CreatePrescriptionRequest,
  AppointmentRecord,
  CreateAppointmentRequest,
  UpdateAppointmentRequest,
  AuditEntry,
  EmergencyAccessRecord,
  AIInsightRecord,
  DoctorPatientRecord,
  DoctorNoteRecord,
  CreateDoctorNoteRequest,
  DrugInteraction,
  ICD10Condition,
  PatientDashboardStats,
  DoctorDashboardStats,
  AdminDashboardStats,
} from './types/medical.js';

// ─── Generics ─────────────────────────────────────────────────────────────────
export type {
  Nullable,
  Optional,
  Maybe,
  DeepPartial,
  SortOrder,
  SortParams,
  FilterParams,
  Environment,
} from './types/common.js';

// ─── Utils ────────────────────────────────────────────────────────────────────
export {
  createSuccessResponse,
  createErrorResponse,
  parsePagination,
  buildPaginationMeta,
} from './utils/api.js';

export {
  isValidEmail,
  isValidUuid,
  isStrongPassword,
  slugify,
  truncate,
  capitalize,
} from './utils/string.js';

export { omit, pick, removeUndefined } from './utils/object.js';

export { uniqueBy, chunkArray } from './utils/array.js';

export { isExpired, addDays, addMinutes } from './utils/date.js';

export { clamp, sleep } from './utils/number.js';

// ─── Constants ────────────────────────────────────────────────────────────────
export { HTTP_STATUS } from './constants/http.js';
export { AUTH } from './constants/auth.js';
export { PAGINATION } from './constants/pagination.js';
export { QUEUES } from './constants/queues.js';
export { EVENTS } from './constants/events.js';
export { REGEX } from './constants/regex.js';
