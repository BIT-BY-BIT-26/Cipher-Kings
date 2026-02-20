export type UserRole = 'ADMIN' | 'PATIENT' | 'DOCTOR';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  walletAddress: string | null;
  avatarUrl: string | null;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/** Safe public representation — no internal fields */
export type UserPublic = Omit<User, 'updatedAt'>;

export interface UpdateUserRequest {
  name?: string;
  avatarUrl?: string;
  walletAddress?: string;
}
