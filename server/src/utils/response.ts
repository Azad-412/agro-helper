import { Response } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errors?: Record<string, string>;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}

export function successResponse<T>(
  res: Response,
  data: T,
  message?: string,
  statusCode: number = 200,
  meta?: ApiResponse['meta']
): Response {
  const payload: ApiResponse<T> = {
    success: true,
    ...(message && { message }),
    data,
    ...(meta && { meta })
  };
  return res.status(statusCode).json(payload);
}

export function errorResponse(
  res: Response,
  error: string,
  statusCode: number = 400,
  errors?: Record<string, string>
): Response {
  const payload: ApiResponse = {
    success: false,
    error,
    ...(errors && { errors })
  };
  return res.status(statusCode).json(payload);
}
