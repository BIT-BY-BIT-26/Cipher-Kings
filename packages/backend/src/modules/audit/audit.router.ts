import { Router } from 'express';
import { auditController } from './audit.controller';
import { authenticate, requireRole } from '../../middleware/authenticate';

export const auditRouter = Router();
auditRouter.use(authenticate);
auditRouter.get('/', auditController.getMyAuditLogs);
auditRouter.get('/all', requireRole('ADMIN'), auditController.getAll);
