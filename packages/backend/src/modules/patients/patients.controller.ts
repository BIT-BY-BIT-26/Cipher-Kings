import type { Response, NextFunction } from 'express';
import { createSuccessResponse, HTTP_STATUS } from '@cipher-kings/shared';
import { patientsService } from './patients.service';
import type { AuthRequest } from '../../middleware/authenticate';

export const patientsController = {
  async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await patientsService.getProfile(req.user!.sub);
      res.json(createSuccessResponse(result));
    } catch (err) { next(err); }
  },
  async createProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await patientsService.createProfile(req.user!.sub, req.body as never);
      res.status(HTTP_STATUS.CREATED).json(createSuccessResponse(result, 'Patient profile created'));
    } catch (err) { next(err); }
  },
  async updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await patientsService.updateProfile(req.user!.sub, req.body as never);
      res.json(createSuccessResponse(result, 'Profile updated'));
    } catch (err) { next(err); }
  },
  async getDashboardStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await patientsService.getDashboardStats(req.user!.sub);
      res.json(createSuccessResponse(result));
    } catch (err) { next(err); }
  },
};
