import type { Request, Response, NextFunction } from 'express';
import { createSuccessResponse, HTTP_STATUS } from '@cipher-kings/shared';
import { authService } from './auth.service';
import type { AuthRequest } from '../../middleware/authenticate';

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.register(req.body as never);
      res
        .status(HTTP_STATUS.CREATED)
        .json(createSuccessResponse(result, 'Account created successfully'));
    } catch (err) {
      next(err);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body as never);
      res.status(HTTP_STATUS.OK).json(createSuccessResponse(result, 'Login successful'));
    } catch (err) {
      next(err);
    }
  },

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body as { refreshToken: string };
      const tokens = await authService.refresh(refreshToken);
      res.status(HTTP_STATUS.OK).json(createSuccessResponse(tokens));
    } catch (err) {
      next(err);
    }
  },

  async logout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (req.user !== undefined) {
        await authService.logout(req.user.sub);
      }
      res.status(HTTP_STATUS.NO_CONTENT).send();
    } catch (err) {
      next(err);
    }
  },

  async me(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      res.status(HTTP_STATUS.OK).json(createSuccessResponse(req.user));
    } catch (err) {
      next(err);
    }
  },
};
