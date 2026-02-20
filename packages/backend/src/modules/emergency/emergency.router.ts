import { Router } from 'express';
import { emergencyController } from './emergency.controller';
import { authenticate } from '../../middleware/authenticate';

export const emergencyRouter = Router();
emergencyRouter.get('/verify/:token', emergencyController.verifyQR); // Public endpoint
emergencyRouter.use(authenticate);
emergencyRouter.post('/generate', emergencyController.generateQR);
emergencyRouter.get('/my-tokens', emergencyController.getMyTokens);
