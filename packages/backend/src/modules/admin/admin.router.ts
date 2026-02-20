import { Router } from 'express';
import { adminController } from './admin.controller';
import { authenticate, requireRole } from '../../middleware/authenticate';

export const adminRouter = Router();
adminRouter.use(authenticate);
adminRouter.use(requireRole('ADMIN'));
adminRouter.get('/stats', adminController.getDashboardStats);
