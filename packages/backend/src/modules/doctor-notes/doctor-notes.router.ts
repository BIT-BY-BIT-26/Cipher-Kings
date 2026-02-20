import { Router } from 'express';
import { doctorNotesController } from './doctor-notes.controller';
import { authenticate, requireRole } from '../../middleware/authenticate';

export const doctorNotesRouter = Router();
doctorNotesRouter.use(authenticate);
doctorNotesRouter.use(requireRole('DOCTOR'));
doctorNotesRouter.get('/', doctorNotesController.getMyNotes);
doctorNotesRouter.post('/', doctorNotesController.create);
doctorNotesRouter.patch('/:id/publish', doctorNotesController.publish);
