import { Router } from 'express';
import { usersController } from './users.controller';
import { authenticate, requireRole } from '../../middleware/authenticate';

export const usersRouter = Router();

usersRouter.use(authenticate);

usersRouter.get('/', requireRole('ADMIN'), usersController.getAll);
usersRouter.get('/me', usersController.getMe);
usersRouter.get('/:id', usersController.getById);
usersRouter.patch('/:id', usersController.update);
usersRouter.delete('/:id', requireRole('ADMIN'), usersController.delete);
