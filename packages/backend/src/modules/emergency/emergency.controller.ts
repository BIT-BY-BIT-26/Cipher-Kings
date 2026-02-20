import type { Request, Response, NextFunction } from 'express';
import { createSuccessResponse, HTTP_STATUS } from '@cipher-kings/shared';
import { emergencyService } from './emergency.service';
import type { AuthRequest } from '../../middleware/authenticate';

export const emergencyController = {
  async generateQR(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await emergencyService.generateQR(req.user!.sub);
      res.status(HTTP_STATUS.CREATED).json(createSuccessResponse(result, 'Emergency QR generated'));
    } catch (err) {
      next(err);
    }
  },
  async verifyQR(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await emergencyService.verifyQR(req.params.token);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
  async getMyTokens(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await emergencyService.getMyTokens(req.user!.sub);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
};
