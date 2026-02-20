import type { Request, Response, NextFunction } from 'express';
import { createSuccessResponse, HTTP_STATUS } from '@cipher-kings/shared';
import { recordsService } from './records.service';
import type { AuthRequest } from '../../middleware/authenticate';

export const recordsController = {
  async getMyRecords(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const type = req.query.type as string | undefined;
      const result = await recordsService.findByPatient(req.user!.sub, type);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await recordsService.findById(req.params.id);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await recordsService.create(req.user!.sub, req.body);
      res.status(HTTP_STATUS.CREATED).json(createSuccessResponse(result, 'Record created'));
    } catch (err) {
      next(err);
    }
  },
};
