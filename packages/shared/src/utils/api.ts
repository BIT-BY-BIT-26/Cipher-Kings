import type { ApiResponse, ApiError, PaginationMeta, PaginationParams } from '../types/api.js';

export function createSuccessResponse<T>(
  data: T,
  message?: string,
  meta?: PaginationMeta,
): ApiResponse<T> {
  return {
    success: true,
    data,
    ...(message !== undefined && { message }),
    ...(meta !== undefined && { meta }),
  };
}

export function createErrorResponse(
  message: string,
  statusCode = 500,
  details?: Record<string, unknown>,
): ApiError {
  return {
    success: false,
    error: statusCodeToKey(statusCode),
    message,
    statusCode,
    ...(details !== undefined && { details }),
  };
}

export function parsePagination(
  params: PaginationParams,
  maxLimit = 100,
): { page: number; limit: number } {
  const page = Math.max(1, Number(params.page ?? 1));
  const limit = Math.min(maxLimit, Math.max(1, Number(params.limit ?? 20)));
  return { page, limit };
}

export function buildPaginationMeta(total: number, page: number, limit: number): PaginationMeta {
  const totalPages = Math.ceil(total / limit);
  return { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 };
}

function statusCodeToKey(status: number): string {
  const map: Record<number, string> = {
    400: 'BAD_REQUEST',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    422: 'UNPROCESSABLE_ENTITY',
    429: 'TOO_MANY_REQUESTS',
    500: 'INTERNAL_SERVER_ERROR',
    503: 'SERVICE_UNAVAILABLE',
  };
  return map[status] ?? 'UNKNOWN_ERROR';
}
