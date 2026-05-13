import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (req.user?.role !== 'admin') {
    next(new ApiError(403, 'Forbidden'));
    return;
  }
  next();
}
