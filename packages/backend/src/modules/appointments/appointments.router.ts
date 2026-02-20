import { Router } from 'express';
import { appointmentsController } from './appointments.controller';
import { authenticate } from '../../middleware/authenticate';

export const appointmentsRouter = Router();
appointmentsRouter.use(authenticate);
appointmentsRouter.get('/', appointmentsController.getMyAppointments);
appointmentsRouter.post('/', appointmentsController.create);
appointmentsRouter.patch('/:id/status', appointmentsController.updateStatus);
