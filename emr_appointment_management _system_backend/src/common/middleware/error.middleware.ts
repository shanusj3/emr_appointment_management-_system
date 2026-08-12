import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors';
import { sendError } from '../utils/response';
import { logger } from '../../config/logger';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (err instanceof AppError) {
    logger.warn(`Handled AppError [${err.statusCode}]: ${err.message}`, err.errors);
    return sendError(res, err.message, err.statusCode, err.errors);
  }

  if ((err as any).code === 11000) {
    logger.warn(`MongoDB Duplicate Key Error: ${err.message}`);
    return sendError(res, 'This record already exists or the time slot is taken.', 409);
  }

  logger.error('Unhandled Internal Server Error', err);
  return sendError(
    res,
    process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    500
  );
};
