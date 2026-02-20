import type { Request, Response } from 'express';
import { HTTP_STATUS } from '@cipher-kings/shared';
import { createErrorResponse } from '@cipher-kings/shared';

export function notFoundHandler(_req: Request, res: Response): void {
  res
    .status(HTTP_STATUS.NOT_FOUND)
    .json(createErrorResponse('Route not found', HTTP_STATUS.NOT_FOUND));
}
