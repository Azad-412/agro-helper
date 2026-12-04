import { Request, Response, NextFunction } from 'express';
import * as auditService from '../services/auditService.js';
import { successResponse } from '../utils/response.js';

export async function getAuditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { category, search, limit } = req.query;
    const logs = await auditService.getAuditLogs({
      category: category as string,
      search: search as string,
      limit: limit ? parseInt(limit as string, 10) : undefined
    });
    successResponse(res, logs);
  } catch (err: any) {
    next(err);
  }
}

export async function getHealth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const health = await auditService.getSystemHealthMetrics();
    successResponse(res, health);
  } catch (err: any) {
    next(err);
  }
}
