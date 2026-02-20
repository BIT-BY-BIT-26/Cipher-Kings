import rateLimit from 'express-rate-limit';
import { HTTP_STATUS } from '@cipher-kings/shared';
import { createErrorResponse } from '@cipher-kings/shared';

export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res
      .status(HTTP_STATUS.TOO_MANY_REQUESTS)
      .json(
        createErrorResponse(
          'Too many requests, please try again later.',
          HTTP_STATUS.TOO_MANY_REQUESTS,
        ),
      );
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res
      .status(HTTP_STATUS.TOO_MANY_REQUESTS)
      .json(
        createErrorResponse(
          'Too many authentication attempts, please try again later.',
          HTTP_STATUS.TOO_MANY_REQUESTS,
        ),
      );
  },
});
