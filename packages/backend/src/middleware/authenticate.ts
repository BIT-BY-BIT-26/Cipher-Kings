import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { JwtPayload } from '@cipher-kings/shared';
import { HTTP_STATUS } from '@cipher-kings/shared';
import { createErrorResponse } from '@cipher-kings/shared';
import { env } from '../config/env';

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (authHeader === undefined || !authHeader.startsWith('Bearer ')) {
    res.status(HTTP_STATUS.UNAUTHORIZED).json(createErrorResponse('No token provided', HTTP_STATUS.UNAUTHORIZED));
    return;
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    req.user = payload;
    next();
  } catch {
    res.status(HTTP_STATUS.UNAUTHORIZED).json(createErrorResponse('Invalid or expired token', HTTP_STATUS.UNAUTHORIZED));
  }
}

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (req.user === undefined) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json(createErrorResponse('Unauthorized', HTTP_STATUS.UNAUTHORIZED));
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(HTTP_STATUS.FORBIDDEN).json(createErrorResponse('Insufficient permissions', HTTP_STATUS.FORBIDDEN));
      return;
    }
    next();
  };
}
