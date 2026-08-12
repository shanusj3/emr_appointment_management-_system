import { Response } from 'express';
import { HTTP_STATUS } from '../constants';
import { ApiResponse } from '../types';

export const sendSuccess = <T>(
  res: Response,
  data: T,
  message = 'Request successful',
  statusCode: number = HTTP_STATUS.OK,
  meta?: ApiResponse['meta']
) => {
  const response: ApiResponse<T> = {
    success: true,
    message,
    data,
    meta,
  };
  return res.status(statusCode).json(response);
};

export const sendError = (
  res: Response,
  message = 'An error occurred',
  statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  errors?: any
) => {
  const response: ApiResponse = {
    success: false,
    message,
    errors,
  };
  return res.status(statusCode).json(response);
};

export const sendPaginated = <T>(
  res: Response,
  items: T[],
  totalItems: number,
  page: number,
  limit: number,
  message = 'Data retrieved successfully'
) => {
  const totalPages = Math.ceil(totalItems / limit) || 1;
  return sendSuccess(res, items, message, HTTP_STATUS.OK, {
    page,
    limit,
    totalItems,
    totalPages,
  });
};
