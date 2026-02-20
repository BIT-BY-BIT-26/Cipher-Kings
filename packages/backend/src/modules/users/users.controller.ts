import type { Response, NextFunction } from 'express';
import {
  createSuccessResponse,
  buildPaginationMeta,
  HTTP_STATUS,
  PAGINATION,
} from '@cipher-kings/shared';
import { usersService } from './users.service';
import type { AuthRequest } from '../../middleware/authenticate';

export const usersController = {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = Number(req.query['page'] ?? PAGINATION.DEFAULT_PAGE);
      const limit = Number(req.query['limit'] ?? PAGINATION.DEFAULT_LIMIT);
      const { users, total } = await usersService.findAll(page, limit);
      const meta = buildPaginationMeta(total, page, limit);
      res.json(createSuccessResponse(users, undefined, meta));
    } catch (err) {
      next(err);
    }
  },

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await usersService.findById(req.params['id'] ?? '');
      res.json(createSuccessResponse(user));
    } catch (err) {
      next(err);
    }
  },

  async getMe(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await usersService.findById(req.user?.sub ?? '');
      res.json(createSuccessResponse(user));
    } catch (err) {
      next(err);
    }
  },

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await usersService.update(req.params['id'] ?? '', req.body as never);
      res.json(createSuccessResponse(user, 'User updated'));
    } catch (err) {
      next(err);
    }
  },

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await usersService.delete(req.params['id'] ?? '');
      res.status(HTTP_STATUS.NO_CONTENT).send();
    } catch (err) {
      next(err);
    }
  },
};
