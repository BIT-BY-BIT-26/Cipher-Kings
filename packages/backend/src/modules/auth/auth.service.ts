import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { LoginRequest, RegisterRequest, AuthResponse, TokenPair } from '@cipher-kings/shared';
import { AUTH, HTTP_STATUS } from '@cipher-kings/shared';
import { prisma } from '../../database/prisma';
import { env } from '../../config/env';
import { AppError } from '../../middleware/error-handler';

export const authService = {
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing !== null) {
      throw new AppError(HTTP_STATUS.CONFLICT, 'Email already in use');
    }

    const role = data.role === 'DOCTOR' ? 'DOCTOR' : data.role === 'ADMIN' ? 'ADMIN' : 'PATIENT';
    const passwordHash = await bcrypt.hash(data.password, AUTH.BCRYPT_SALT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        role,
        walletAddress: data.walletAddress,
      },
    });

    const tokens = generateTokens({ sub: user.id, email: user.email, role: user.role });
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress,
        avatarUrl: user.avatarUrl,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
      },
      tokens,
    };
  },

  async login(data: LoginRequest): Promise<AuthResponse> {
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (user === null) {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, 'Invalid email or password');
    }

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, 'Invalid email or password');
    }

    const tokens = generateTokens({ sub: user.id, email: user.email, role: user.role });
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress,
        avatarUrl: user.avatarUrl,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
      },
      tokens,
    };
  },

  async refresh(token: string): Promise<TokenPair> {
    let payload: { sub: string; email: string; role: string };
    try {
      payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as typeof payload;
    } catch {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, 'Invalid refresh token');
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (user === null || user.refreshToken !== token) {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, 'Refresh token revoked');
    }

    const tokens = generateTokens({ sub: user.id, email: user.email, role: user.role });
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken },
    });
    return tokens;
  },

  async logout(userId: string): Promise<void> {
    await prisma.user.update({ where: { id: userId }, data: { refreshToken: null } });
  },
};

function generateTokens(payload: { sub: string; email: string; role: string }): TokenPair {
  const accessToken = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  } as jwt.SignOptions);
  const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  } as jwt.SignOptions);
  return { accessToken, refreshToken, expiresIn: 15 * 60 };
}
