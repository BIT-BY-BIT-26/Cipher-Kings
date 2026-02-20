import type { Response, NextFunction } from 'express';
import { createSuccessResponse, HTTP_STATUS } from '@cipher-kings/shared';
import { doctorNotesService } from './doctor-notes.service';
import type { AuthRequest } from '../../middleware/authenticate';

export const doctorNotesController = {
  async getMyNotes(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await doctorNotesService.findForDoctor(req.user!.sub);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await doctorNotesService.create(req.user!.sub, req.body);
      res.status(HTTP_STATUS.CREATED).json(createSuccessResponse(result, 'Note created'));
    } catch (err) {
      next(err);
    }
  },
  async publish(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await doctorNotesService.publish(req.params.id, req.body as never);
      res.json(createSuccessResponse(result, 'Note published'));
    } catch (err) {
      next(err);
    }
  },
};
