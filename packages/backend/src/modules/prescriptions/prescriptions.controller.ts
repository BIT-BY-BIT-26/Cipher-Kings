import type { Response, NextFunction } from 'express';
import { createSuccessResponse, HTTP_STATUS } from '@cipher-kings/shared';
import { prescriptionsService } from './prescriptions.service';
import type { AuthRequest } from '../../middleware/authenticate';

export const prescriptionsController = {
  async getMyPrescriptions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const role = req.user!.role;
      const result =
        role === 'DOCTOR'
          ? await prescriptionsService.findForDoctor(req.user!.sub)
          : await prescriptionsService.findForPatient(req.user!.sub);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await prescriptionsService.findById(req.params.id);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await prescriptionsService.create(req.user!.sub, req.body);
      res.status(HTTP_STATUS.CREATED).json(createSuccessResponse(result, 'Prescription created'));
    } catch (err) {
      next(err);
    }
  },
  async updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await prescriptionsService.updateStatus(req.params.id, req.body.status);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
};
