import type { Response, NextFunction } from 'express';
import { createSuccessResponse, HTTP_STATUS } from '@cipher-kings/shared';
import { appointmentsService } from './appointments.service';
import type { AuthRequest } from '../../middleware/authenticate';

export const appointmentsController = {
  async getMyAppointments(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const role = req.user!.role;
      const result =
        role === 'DOCTOR'
          ? await appointmentsService.findForDoctor(req.user!.sub)
          : await appointmentsService.findForPatient(req.user!.sub);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await appointmentsService.create(req.user!.sub, req.body);
      res.status(HTTP_STATUS.CREATED).json(createSuccessResponse(result, 'Appointment requested'));
    } catch (err) {
      next(err);
    }
  },
  async updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await appointmentsService.updateStatus(req.params.id, req.body.status);
      res.json(createSuccessResponse(result));
    } catch (err) {
      next(err);
    }
  },
};
