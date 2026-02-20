import { Router } from 'express';
import { aiInsightsController } from './ai-insights.controller';
import { authenticate } from '../../middleware/authenticate';

export const aiInsightsRouter = Router();
aiInsightsRouter.use(authenticate);
aiInsightsRouter.get('/', aiInsightsController.getMyInsights);
aiInsightsRouter.get('/:id', aiInsightsController.getById);
