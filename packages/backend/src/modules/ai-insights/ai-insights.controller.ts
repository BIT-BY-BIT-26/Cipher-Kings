import type { Request, Response, NextFunction } from 'express';
import { createSuccessResponse, HTTP_STATUS } from '@cipher-kings/shared';
import { aiInsightsService } from './ai-insights.service';
import type { AuthRequest } from '../../middleware/authenticate';

export const aiInsightsController = {
  async getMyInsights(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await aiInsightsService.findForPatient(req.user!.sub);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await aiInsightsService.findById(req.params.id);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
};
