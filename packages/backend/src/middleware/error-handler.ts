import type { Request, Response, NextFunction } from 'express';
import { HTTP_STATUS } from '@cipher-kings/shared';
import { createErrorResponse } from '@cipher-kings/shared';
import { logger } from '../infrastructure/logger';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json(createErrorResponse(err.message, err.statusCode, err.details));
    return;
  }

  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res
    .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    .json(createErrorResponse('An unexpected error occurred', HTTP_STATUS.INTERNAL_SERVER_ERROR));
}
