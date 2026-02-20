import { Router } from 'express';
import { permissionsController } from './permissions.controller';
import { authenticate } from '../../middleware/authenticate';

export const permissionsRouter = Router();
permissionsRouter.use(authenticate);
permissionsRouter.get('/', permissionsController.getMyPermissions);
permissionsRouter.post('/', permissionsController.createRequest);
permissionsRouter.patch('/:id', permissionsController.updateStatus);
