import type { Request, Response, NextFunction } from 'express';
import { createSuccessResponse } from '@cipher-kings/shared';
import { adminService } from './admin.service';

export const adminController = {
  async getDashboardStats(_req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.getDashboardStats();
      res.json(createSuccessResponse(result));
    } catch (err) { next(err); }
  },
};
