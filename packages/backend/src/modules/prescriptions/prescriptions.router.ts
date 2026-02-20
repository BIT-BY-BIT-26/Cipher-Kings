import { Router } from 'express';
import { prescriptionsController } from './prescriptions.controller';
import { authenticate } from '../../middleware/authenticate';

export const prescriptionsRouter = Router();
prescriptionsRouter.use(authenticate);
prescriptionsRouter.get('/', prescriptionsController.getMyPrescriptions);
prescriptionsRouter.get('/:id', prescriptionsController.getById);
prescriptionsRouter.post('/', prescriptionsController.create);
prescriptionsRouter.patch('/:id/status', prescriptionsController.updateStatus);
