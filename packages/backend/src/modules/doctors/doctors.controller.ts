import type { Response, NextFunction } from 'express';
import { createSuccessResponse, HTTP_STATUS } from '@cipher-kings/shared';
import { doctorsService } from './doctors.service';
import type { AuthRequest } from '../../middleware/authenticate';

export const doctorsController = {
  async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await doctorsService.getProfile(req.user!.sub);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
  async createProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await doctorsService.createProfile(req.user!.sub, req.body as never);
      res.status(HTTP_STATUS.CREATED).json(createSuccessResponse(result, 'Doctor profile created'));
    } catch (err) {
      next(err);
    }
  },
  async getPatients(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await doctorsService.getPatients(req.user!.sub);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
  async getDashboardStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await doctorsService.getDashboardStats(req.user!.sub);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
};
