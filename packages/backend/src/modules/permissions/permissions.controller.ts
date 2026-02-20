import type { Response, NextFunction } from 'express';
import { createSuccessResponse, HTTP_STATUS } from '@cipher-kings/shared';
import { permissionsService } from './permissions.service';
import type { AuthRequest } from '../../middleware/authenticate';

export const permissionsController = {
  async getMyPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const role = req.user!.role;
      const result = role === 'DOCTOR'
        ? await permissionsService.getForDoctor(req.user!.sub)
        : await permissionsService.getForPatient(req.user!.sub);
      res.json(createSuccessResponse(result));
    } catch (err) { next(err); }
  },
  async createRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await permissionsService.createRequest(req.user!.sub, req.body);
      res.status(HTTP_STATUS.CREATED).json(createSuccessResponse(result, 'Access request created'));
    } catch (err) { next(err); }
  },
  async updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await permissionsService.updateStatus(req.params.id, req.user!.sub, req.body as never);
      res.json(createSuccessResponse(result, 'Access request updated'));
    } catch (err) { next(err); }
  },
};
