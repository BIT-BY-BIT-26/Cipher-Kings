import { Router } from 'express';
import { recordsController } from './records.controller';
import { authenticate } from '../../middleware/authenticate';

export const recordsRouter = Router();
recordsRouter.use(authenticate);
recordsRouter.get('/', recordsController.getMyRecords);
recordsRouter.get('/:id', recordsController.getById);
recordsRouter.post('/', recordsController.create);
