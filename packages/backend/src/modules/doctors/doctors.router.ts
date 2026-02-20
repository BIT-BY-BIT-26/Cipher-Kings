import { Router } from 'express';
import { doctorsController } from './doctors.controller';
import { authenticate } from '../../middleware/authenticate';

export const doctorsRouter = Router();
doctorsRouter.use(authenticate);
doctorsRouter.get('/me', doctorsController.getProfile);
doctorsRouter.post('/me', doctorsController.createProfile);
doctorsRouter.get('/me/patients', doctorsController.getPatients);
doctorsRouter.get('/me/stats', doctorsController.getDashboardStats);
