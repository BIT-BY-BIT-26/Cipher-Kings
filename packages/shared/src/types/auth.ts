import type { UserPublic, UserRole } from './user.js';

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  walletAddress?: string;
}

export interface AuthResponse {
  user: UserPublic;
  tokens: TokenPair;
}
