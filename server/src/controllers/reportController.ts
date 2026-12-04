import { Request, Response, NextFunction } from 'express';
import * as reportService from '../services/reportService.js';
import { successResponse } from '../utils/response.js';

export async function getOverview(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await reportService.getOverviewReport();
    successResponse(res, data);
  } catch (err: any) {
    next(err);
  }
}

export async function getProblemAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await reportService.getProblemAnalytics();
    successResponse(res, data);
  } catch (err: any) {
    next(err);
  }
}

export async function getExpertAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await reportService.getExpertAnalytics();
    successResponse(res, data);
  } catch (err: any) {
    next(err);
  }
}

export async function getUserGrowth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const range = (req.query.range as string) || '30d';
    const data = await reportService.getUserGrowthReport(range);
    successResponse(res, data);
  } catch (err: any) {
    next(err);
  }
}

export async function getProblemTrends(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const range = (req.query.range as string) || '30d';
    const data = await reportService.getProblemTrendsReport(range);
    successResponse(res, data);
  } catch (err: any) {
    next(err);
  }
}

export async function getMonthlyResolution(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await reportService.getMonthlyResolutionReport();
    successResponse(res, data);
  } catch (err: any) {
    next(err);
  }
}

export async function getRegionalAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await reportService.getRegionalReport();
    successResponse(res, data);
  } catch (err: any) {
    next(err);
  }
}

export async function getSupportAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await reportService.getSupportAnalyticsReport();
    successResponse(res, data);
  } catch (err: any) {
    next(err);
  }
}
