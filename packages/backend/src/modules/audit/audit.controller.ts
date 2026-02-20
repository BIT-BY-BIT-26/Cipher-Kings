import type { Request, Response, NextFunction } from 'express';
import { createSuccessResponse, buildPaginationMeta, parsePagination } from '@cipher-kings/shared';
import { auditService } from './audit.service';
import type { AuthRequest } from '../../middleware/authenticate';

export const auditController = {
  async getMyAuditLogs(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await auditService.findByUser(req.user!.sub);
      res.json(createSuccessResponse(result));
    } catch (err) { next(err); }
  },
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit } = parsePagination(req.query as any);
      const { data, total } = await auditService.findAll(page, limit);
      res.json(createSuccessResponse(data, undefined, buildPaginationMeta(total, page, limit)));
    } catch (err) { next(err); }
  },
};
