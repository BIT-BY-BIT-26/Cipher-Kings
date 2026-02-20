import { Router } from 'express';
import { patientsController } from './patients.controller';
import { authenticate } from '../../middleware/authenticate';

export const patientsRouter = Router();
patientsRouter.use(authenticate);
patientsRouter.get('/me', patientsController.getProfile);
patientsRouter.post('/me', patientsController.createProfile);
patientsRouter.patch('/me', patientsController.updateProfile);
patientsRouter.get('/me/stats', patientsController.getDashboardStats);
